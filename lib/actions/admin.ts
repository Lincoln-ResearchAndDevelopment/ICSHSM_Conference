"use server";

import { query } from "@/lib/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { verifySessionToken, hashPassword } from "@/lib/auth-utils";
import { sendApprovalEmail } from "@/lib/emails";
import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Professional Auth Gate
 * Ensures only authenticated admins can perform these actions.
 */
async function checkAuth(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;
  
  if (!token) {
    throw new Error("Unauthorized: Administrative access required.");
  }
  
  const payload = await verifySessionToken(token);
  if (!payload || payload.role !== "admin") {
    throw new Error("Forbidden: Insufficient privileges.");
  }

  return payload.userId;
}

// Helper to save files to the local file system
async function saveFileLocally(file: File, subfolder: string): Promise<string> {
  if (!file || file.size === 0) return "";
  
  // Only allow safe image types
  const allowedExtensions = /\.(jpg|jpeg|png|gif|webp|pdf)$/i;
  if (!allowedExtensions.test(file.name)) {
    throw new Error("File type not allowed. Only images and PDFs are accepted.");
  }
  
  // Limit file size to 10MB
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File too large. Maximum size is 10MB.");
  }
  
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  const uploadDir = path.join(process.cwd(), "public", "uploads", subfolder);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const filename = `${Date.now()}_${safeName}`;
  const filepath = path.join(uploadDir, filename);
  
  await fs.promises.writeFile(filepath, buffer);
  return `/uploads/${subfolder}/${filename}`;
}

// 1. Manage Registration Status
export async function updateRegistrationStatus(id: string, status: "Paid" | "Rejected" | "Pending") {
  await checkAuth();

  // 1. Update the status
  await query(
    "UPDATE registrations SET status = ? WHERE id = ?",
    [status, id]
  );

  // 2. Fetch the registration info to send email
  const regs = await query(
    "SELECT full_name, email FROM registrations WHERE id = ?",
    [id]
  );
  const updatedData = regs[0];
  
  // 3. If status is Paid (Approved), send approval email
  if (status === "Paid" && updatedData) {
    try {
      await sendApprovalEmail(updatedData.email, updatedData.full_name);
    } catch (emailErr) {
      console.error("Failed to send approval email:", emailErr);
    }
  }

  revalidatePath("/admin/registrations");
  return { success: true };
}

// 2. Update Homepage Content
export async function updateHomepageContent(section: string, content: unknown) {
  await checkAuth();

  const contentStr = JSON.stringify(content);
  const id = crypto.randomUUID();

  // MySQL Upsert using ON DUPLICATE KEY UPDATE
  await query(
    "INSERT INTO homepage_content (id, section_name, content) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content = VALUES(content)",
    [id, section, contentStr]
  );

  // Bust the unstable_cache
  revalidateTag("homepage_content", "max");
  revalidatePath("/", "layout");
  revalidatePath("/admin/content-manager", "page");
  return { success: true };
}

export async function getGalleryItems() {
  await checkAuth();
  const data = await query("SELECT * FROM gallery_items ORDER BY created_at DESC");
  return data || [];
}

export async function deleteGalleryItem(id: string, imageUrl: string) {
  await checkAuth();
  
  // 1. Delete from local Storage if it's a relative local URL
  if (imageUrl.startsWith("/uploads/")) {
    const localPath = path.join(process.cwd(), "public", imageUrl);
    if (fs.existsSync(localPath)) {
      try {
        await fs.promises.unlink(localPath);
      } catch (err) {
        console.error("Failed to delete local file:", err);
      }
    }
  }

  // 2. Delete from DB
  await query("DELETE FROM gallery_items WHERE id = ?", [id]);
  
  revalidatePath("/admin/gallery", "page");
  revalidatePath("/", "layout");
  revalidateTag("gallery_items", "max");
  return { success: true };
}

export async function uploadGalleryItem(formData: FormData) {
  await checkAuth();
  const file = formData.get("file") as File;
  const title = formData.get("title") as string;
  const year = formData.get("year") as string;
  
  const publicPath = await saveFileLocally(file, "gallery");

  const id = crypto.randomUUID();
  await query(
    "INSERT INTO gallery_items (id, caption, year_tag, image_url) VALUES (?, ?, ?, ?)",
    [id, title, year, publicPath]
  );

  revalidatePath("/admin/gallery", "page");
  revalidatePath("/", "layout");
  revalidateTag("gallery_items", "max");
  return { success: true };
}

export async function updateGalleryItem(id: string, caption: string, year_tag: string) {
  await checkAuth();

  await query(
    "UPDATE gallery_items SET caption = ?, year_tag = ? WHERE id = ?",
    [caption, year_tag, id]
  );

  revalidatePath("/admin/gallery", "page");
  revalidateTag("gallery_items", "max");
  return { success: true };
}

export async function migrateLegacyGallery(filenames: string[]) {
  await checkAuth();
  const baseUrl = "https://admin.icshsm.org/wp-content/uploads/2026/01/";
  let successCount = 0;
  const errors: string[] = [];

  const uploadDir = path.join(process.cwd(), "public", "uploads", "gallery");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  for (const filename of filenames) {
    try {
      // 1. Fetch from WP
      const wpResponse = await fetch(`${baseUrl}${filename}`);
      if (!wpResponse.ok) throw new Error(`WP Fetch Failed: ${wpResponse.statusText}`);
      
      const arrayBuffer = await wpResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // 2. Save locally
      const localFileName = `migrated_${Date.now()}_${filename}`;
      const localFilePath = path.join(uploadDir, localFileName);
      await fs.promises.writeFile(localFilePath, buffer);
      const publicPath = `/uploads/gallery/${localFileName}`;

      // 3. Insert Record
      const id = crypto.randomUUID();
      await query(
        "INSERT INTO gallery_items (id, caption, year_tag, image_url) VALUES (?, 'ICSHSM 2026 Archive', '2024', ?)",
        [id, publicPath]
      );

      successCount++;
    } catch (err: any) {
      console.error(`Migration Failed for ${filename}:`, err);
      errors.push(`${filename}: ${err.message}`);
    }
  }

  revalidatePath("/admin/gallery", "page");
  revalidateTag("gallery_items", "max");
  return { success: true, migrated: successCount, errors };
}

// 3. Delete Registration
export async function deleteRegistration(id: string) {
  await checkAuth();
  await query("DELETE FROM registrations WHERE id = ?", [id]);
  
  revalidatePath("/admin/registrations");
  return { success: true };
}

// 4. Update Abstract Status
export async function updateAbstractStatus(id: string, status: "Paid" | "Rejected" | "Pending") {
  await checkAuth();

  // 1. Update the status
  await query(
    "UPDATE abstract_submissions SET status = ? WHERE id = ?",
    [status, id]
  );

  // 2. Fetch abstract info to send email
  const abstracts = await query(
    "SELECT full_name, email FROM abstract_submissions WHERE id = ?",
    [id]
  );
  const updatedData = abstracts[0];
  
  // 3. If status is Paid (Approved), send approval email
  if (status === "Paid" && updatedData) {
    try {
      await sendApprovalEmail(updatedData.email, updatedData.full_name);
    } catch (emailErr) {
      console.error("Failed to send approval email:", emailErr);
    }
  }

  revalidatePath("/admin/abstracts");
  return { success: true };
}

// 5. Delete Abstract
export async function deleteAbstract(id: string) {
  await checkAuth();
  await query("DELETE FROM abstract_submissions WHERE id = ?", [id]);
  
  revalidatePath("/admin/abstracts");
  return { success: true };
}

// 4. Newsletter Broadcast
import { sendBulkNewsletter } from "@/lib/emails";

export async function getNewsletterSubscribers() {
  await checkAuth();
  const data = await query("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC");
  return data || [];
}

export async function sendNewsletterToAll(subject: string, content: string) {
  await checkAuth();

  // 1. Fetch all active subscribers
  const subscribers = await query(
    "SELECT email FROM newsletter_subscribers WHERE status = 'active'"
  );

  if (!subscribers || subscribers.length === 0) {
    return { success: false, error: "No active subscribers found." };
  }

  const emails = subscribers.map((s: { email: string }) => s.email);
  const batchSize = 50;
  let successCount = 0;

  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);
    const result = await sendBulkNewsletter(subject, content, batch);
    if (result.success) successCount += batch.length;
  }

  return { success: true, count: successCount };
}

/**
 * Updates the current admin's password
 */
export async function updatePassword(newPassword: string) {
  try {
    const userId = await checkAuth();
    
    // Enforce strength requirements (Warning 13)
    if (newPassword.length < 8) {
      return { error: "Password must be at least 8 characters long." };
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return { error: "Password must contain uppercase, lowercase, and numeric characters." };
    }

    const hashedPassword = await hashPassword(newPassword);
    
    await query(
      "UPDATE users SET encrypted_password = ? WHERE id = ?",
      [hashedPassword, userId]
    );

    return { success: "Password updated successfully." };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * 7. Conference Settings Management
 */
export async function getConferenceSettings() {
  const data = await query("SELECT * FROM conference_settings");
  // Ensure values are parsed JSON and key maps to key_name
  return (data || []).map((s: any) => ({
    id: s.id,
    key: s.key_name,
    value: typeof s.value === 'string' ? JSON.parse(s.value) : s.value,
    updated_at: s.updated_at
  }));
}

export async function updateConferenceSetting(key: string, value: any) {
  try {
    await checkAuth();
    
    const valueStr = JSON.stringify(value);
    const id = crypto.randomUUID();

    await query(
      "INSERT INTO conference_settings (id, key_name, value) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
      [id, key, valueStr]
    );
    
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || error };
  }
}

export async function getKeyMembers() {
  const data = await query("SELECT * FROM key_members ORDER BY display_order ASC");
  return data || [];
}

export async function saveKeyMember(id: string | null, memberData: any) {
  try {
    await checkAuth();
    
    if (id) {
      await query(
        "UPDATE key_members SET name = ?, credentials = ?, role = ?, institution = ?, image_url = ?, bio = ?, display_order = ? WHERE id = ?",
        [
          memberData.name,
          memberData.credentials || null,
          memberData.role,
          memberData.institution || null,
          memberData.image_url || null,
          memberData.bio || null,
          memberData.display_order || 0,
          id
        ]
      );
    } else {
      const newId = crypto.randomUUID();
      await query(
        "INSERT INTO key_members (id, member_id, name, credentials, role, institution, image_url, bio, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          newId,
          newId,
          memberData.name,
          memberData.credentials || null,
          memberData.role,
          memberData.institution || null,
          memberData.image_url || null,
          memberData.bio || null,
          memberData.display_order || 0
        ]
      );
    }
    
    revalidatePath("/key-members", "page");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || error };
  }
}

export async function deleteKeyMember(id: string) {
  try {
    await checkAuth();
    await query("DELETE FROM key_members WHERE id = ?", [id]);
    revalidatePath("/key-members", "page");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || error };
  }
}
