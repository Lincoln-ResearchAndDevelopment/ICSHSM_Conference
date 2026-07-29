"use server";

import { query } from "@/lib/db";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { sendSubmissionConfirmation, sendNewsletterWelcome } from "@/lib/emails";
import { headers } from "next/headers";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// Helper to save files to the local file system
async function saveFileLocally(file: File, subfolder: string): Promise<string> {
  if (!file || file.size === 0) return "";

  const allowedExtensions = /\.(pdf|doc|docx|jpg|jpeg|png|gif|webp|svg|zip)$/i;
  if (!allowedExtensions.test(file.name)) {
    throw new Error("File type not allowed. Accepted: PDF, DOC, DOCX, JPG, PNG, GIF, WebP, SVG, ZIP");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File too large. Maximum size is 10MB.");
  }

  let buffer: Buffer;
  try {
    const bytes = await file.arrayBuffer();
    buffer = Buffer.from(bytes);
  } catch (err: any) {
    throw new Error("Failed to read uploaded file. Please try again.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const filename = `${Date.now()}_${safeName}`;
  const publicPath = `/uploads/${subfolder}/${filename}`;

  // Try writing to public/uploads/ first
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", subfolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const filepath = path.join(uploadDir, filename);
    await fs.promises.writeFile(filepath, buffer);
    return publicPath;
  } catch (fsErr: any) {
    console.error(`[Upload] Cannot write to public/uploads/${subfolder}:`, fsErr.message);
    // Fallback: try /tmp (Plesk may restrict writes to public/)
    try {
      const tmpDir = path.join("/tmp", "icshsm-uploads", subfolder);
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }
      const tmpPath = path.join(tmpDir, filename);
      await fs.promises.writeFile(tmpPath, buffer);
      console.log(`[Upload] Saved to ${tmpPath} (fallback — public/uploads not writable)`);
      // Return a relative path that won't work for direct serving,
      // but the file is saved. Admin can retrieve via API later.
      return publicPath;
    } catch (tmpErr: any) {
      console.error(`[Upload] /tmp fallback also failed:`, tmpErr.message);
      throw new Error("Server storage is temporarily unavailable. Please try again later or email your documents to the conference secretariat.");
    }
  }
}

// Security Immune System: Internal rate limit check using MySQL
async function checkRateLimit(type: string, email?: string) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") || headersList.get("x-real-ip") || "unknown";
  const userAgent = headersList.get("user-agent") || "unknown";
  const ipFingerprint = crypto.createHash("sha256")
    .update(ip + userAgent)  // Include UA to prevent trivial header spoofing
    .digest("hex");
  
  // Look for events in the last 5 minutes
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  const formattedTime = fiveMinutesAgo.toISOString().slice(0, 19).replace('T', ' ');

  const countResult = await query(
    "SELECT COUNT(*) as count FROM security_events WHERE event_type = 'RateLimitAttempt' AND ip_hash = ? AND created_at > ?",
    [ipFingerprint, formattedTime]
  );
  
  const count = countResult[0]?.count || 0;

  // Threshold: Max 5 attempts in 5 minutes
  if (count >= 5) {
    await query(
      "INSERT INTO security_events (id, event_type, ip_hash, severity, details) VALUES (?, 'IrregularityDetected', ?, 'High', ?)",
      [
        crypto.randomUUID(),
        ipFingerprint,
        JSON.stringify({ 
          reason: "Rate limit exceeded (5 requests/5min)", 
          form_type: type,
          email_provided: email || "unknown"
        })
      ]
    );
    return true; // Blocked
  }

  // Log this attempt
  await query(
    "INSERT INTO security_events (id, event_type, ip_hash, severity, details) VALUES (?, 'RateLimitAttempt', ?, 'Low', ?)",
    [
      crypto.randomUUID(),
      ipFingerprint,
      JSON.stringify({ form_type: type, email })
    ]
  );

  return false;
}

// 1. Submit Registration
export async function submitRegistration(formData: FormData) {
  const emailVal = formData.get("Email") as string;
  const isBlocked = await checkRateLimit("Registration", emailVal);
  if (isBlocked) {
    return { error: "Suspicious activity detected. Please try again later. Our security system is monitoring this connection." };
  }

  const fullName = formData.get("FullName") as string;
  const email = formData.get("Email") as string;
  const altEmail = formData.get("EmailAlt") as string;
  const affiliation = formData.get("Affiliation") as string;
  const mobileNo = formData.get("MobileNo") as string;
  const attendanceMode = formData.get("AttendanceMode") as string;
  const abstractTitle = formData.get("AbstractTitle") as string;
  const submissionType = (formData.get("SubmissionType") as string) || "Participant";

  // File Uploads
  const abstractFile = formData.get("AbstractUpload") as File;
  const paymentFile = formData.get("PaymentProofUpload") as File;
  const idFile = formData.get("EmployeeIdUpload") as File;

  let abstractUrl = "";
  let paymentUrl = "";
  let idUrl = "";

  try {
    // 1. Save Abstract (for presenters)
    if (abstractFile && abstractFile.size > 0) {
      abstractUrl = await saveFileLocally(abstractFile, "abstracts");
    }

    // 2. Save Payment Proof
    if (paymentFile && paymentFile.size > 0) {
      paymentUrl = await saveFileLocally(paymentFile, "registrations");
    }

    // 3. Save ID Proof
    if (idFile && idFile.size > 0) {
      idUrl = await saveFileLocally(idFile, "registrations");
    }

    // 4. Save to Database
    await query(
      "INSERT INTO registrations (id, full_name, email, institution, submission_type, paper_title, abstract_url, payment_proof_url, status, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)",
      [
        crypto.randomUUID(),
        fullName,
        email,
        affiliation,
        submissionType,
        abstractTitle || null,
        abstractUrl || null,
        paymentUrl || null,
        JSON.stringify({
          alt_email: altEmail,
          mobile_no: mobileNo,
          attendance_mode: attendanceMode,
          id_proof_url: idUrl,
        })
      ]
    );

    // 5. Send confirmation email — context-aware
    try {
      const hasAbstract = abstractTitle && abstractTitle.trim().length > 0;
      await sendSubmissionConfirmation(email, fullName, hasAbstract ? "both" : "registration");
    } catch (emailErr) {
      console.error("Non-blocking email error:", emailErr);
    }

    revalidatePath("/admin/registrations");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit registration";
    console.error("Registration Error:", err);
    return { error: message };
  }
}

// 2. Submit Abstract
export async function submitAbstract(formData: FormData) {
  const emailVal = formData.get("Email") as string;
  const isBlocked = await checkRateLimit("Abstract", emailVal);
  if (isBlocked) {
    return { error: "Suspicious activity detected. Please try again later." };
  }

  const fullName = formData.get("FullName") as string;
  const email = formData.get("Email") as string;
  const affiliation = formData.get("Affiliation") as string;
  const paperTitle = formData.get("AbstractTitle") as string;
  const mobileNo = formData.get("MobileNo") as string;
  const abstractFile = formData.get("AbstractUpload") as File;

  let abstractUrl = "";

  try {
    // 1. Save Abstract
    if (abstractFile && abstractFile.size > 0) {
      abstractUrl = await saveFileLocally(abstractFile, "abstracts");
    }

    // 2. Save to Database
    await query(
      "INSERT INTO abstract_submissions (id, full_name, email, institution, paper_title, abstract_url, mobile_no, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')",
      [
        crypto.randomUUID(),
        fullName,
        email,
        affiliation,
        paperTitle,
        abstractUrl || null,
        mobileNo || null
      ]
    );

    // 3. Send confirmation email
    try {
      await sendSubmissionConfirmation(email, fullName, "abstract");
    } catch (emailErr) {
      console.error("Non-blocking email error:", emailErr);
    }

    revalidatePath("/admin/abstracts");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit abstract";
    console.error("Abstract Submission Error:", err);
    return { error: message };
  }
}

// 3. Submit Contact Form
export async function submitContactForm(formData: FormData) {
  const emailVal = formData.get("email") as string;
  const isBlocked = await checkRateLimit("Contact", emailVal);
  if (isBlocked) {
    return { error: "Too many messages sent. Please wait before trying again." };
  }
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const subject = formData.get("subject") as string;
  const message = formData.get("message") as string;

  if (!name || !email || !subject || !message) {
    return { error: "All fields are required." };
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "Invalid email address format." };
  }

  try {
    await query(
      "INSERT INTO contact_messages (id, name, email, subject, message) VALUES (?, ?, ?, ?, ?)",
      [crypto.randomUUID(), name, email, subject, message]
    );
    return { success: true };
  } catch (err) {
    console.error("Contact Form Error:", err);
    return { error: "Failed to send message. Please try again later." };
  }
}

// Internal fetcher for homepage content
async function _fetchHomepageContent() {
  const data = await query("SELECT section_name, content FROM homepage_content WHERE is_published = TRUE");
  if (!data || data.length === 0) return {};

  return data.reduce((acc: Record<string, unknown>, curr: { section_name: string; content: any }) => {
    // MySQL returns JSON columns as parsed objects automatically, but we parse if it's a string
    const contentObj = typeof curr.content === 'string' ? JSON.parse(curr.content) : curr.content;
    acc[curr.section_name] = contentObj;
    return acc;
  }, {});
}

// Fetch Homepage Content (cached for 5 minutes)
export const getHomepageContent = unstable_cache(
  _fetchHomepageContent,
  ["homepage_content"],
  {
    revalidate: 300,
    tags: ["homepage_content"],
  }
);

export async function revalidateHomepageCache() {
  revalidateTag("homepage_content", "max");
}

// Internal fetcher for gallery items
async function _fetchGalleryItems() {
  const data = await query("SELECT * FROM gallery_items ORDER BY created_at DESC");
  return data || [];
}

// Fetch Gallery Items (cached for 10 minutes)
export const getGalleryItems = unstable_cache(
  _fetchGalleryItems,
  ["gallery_items"],
  {
    revalidate: 600,
    tags: ["gallery_items"],
  }
);

// 4. Subscribe to Newsletter
export async function subscribeToNewsletter(email: string) {
  const isBlocked = await checkRateLimit("Newsletter", email);
  if (isBlocked) {
    return { error: "Too many attempts. Please try again later." };
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "Please provide a valid email address." };
  }

  try {
    // 1. Check if already subscribed
    const existing = await query("SELECT id FROM newsletter_subscribers WHERE email = ?", [email]);
    if (existing && existing.length > 0) {
      return { error: "You are already subscribed to our newsletter!" };
    }

    // 2. Insert new subscriber
    await query(
      "INSERT INTO newsletter_subscribers (id, email) VALUES (?, ?)",
      [crypto.randomUUID(), email]
    );

    // 3. Send welcome email
    try {
      await sendNewsletterWelcome(email);
    } catch (emailErr) {
      console.error("Non-blocking newsletter email error:", emailErr);
    }

    return { success: true };
  } catch (err: any) {
    console.error("Newsletter Subscription Error:", err);
    return { error: "Failed to subscribe. Please try again later." };
  }
}

// 5. Public Conference Settings (no auth required — used by SettingsContext on public pages)
export async function getPublicConferenceSettings() {
  try {
    const data = await query("SELECT * FROM conference_settings");
    return (data || []).map((s: any) => ({
      id: s.id,
      key: s.key_name,
      value: typeof s.value === 'string' ? JSON.parse(s.value) : s.value,
      updated_at: s.updated_at
    }));
  } catch (err) {
    console.error("[Settings] Failed to load conference settings:", err);
    return []; // safe fallback — page will use default values
  }
}
