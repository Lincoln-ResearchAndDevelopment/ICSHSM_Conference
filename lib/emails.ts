/**
 * ICSHSM 2026 — Email Module
 *
 * Uses Resend (resend.com) as the primary transport. Free tier: 100 emails/day.
 * Set RESEND_API_KEY in your .env to enable.
 *
 * Gmail SMTP is available as fallback but requires:
 *   1. 2-Factor Authentication enabled on the Google account
 *   2. An "App Password" generated at https://myaccount.google.com/apppasswords
 *   3. GMAIL_USER + GMAIL_APP_PASSWORD set in .env
 *
 * For production, Resend is strongly recommended — it's purpose-built for
 * transactional email and doesn't require Gmail workarounds.
 *
 * Sign up: https://resend.com (free: 100 emails/day, $20/mo for 50k/month)
 */

import nodemailer from 'nodemailer';
import { Resend } from 'resend';

// ── Resend (primary) ──────────────────────────────────────────
const resendKey = process.env.RESEND_API_KEY;
const isResendEnabled = !!(resendKey && !resendKey.includes("PASTE_YOUR") && resendKey !== "");
const resend = isResendEnabled ? new Resend(resendKey) : null;

// ── Gmail SMTP (fallback) — lazy, avoids import-time crash ───
let _transporter: nodemailer.Transporter | null | undefined;
function getTransporter(): nodemailer.Transporter | null {
  if (_transporter === undefined) {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass || user === "dev@localhost") {
      console.warn("[Email] Gmail not configured — set GMAIL_USER and GMAIL_APP_PASSWORD in .env");
      _transporter = null;
    } else {
      _transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      });
      console.log(`[Email] Gmail SMTP configured for ${user}`);
    }
  }
  return _transporter;
}

const SENDER_EMAIL = process.env.GMAIL_USER || "noreply@icshsm.org";

// ── Unified send ──────────────────────────────────────────────
interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail({ to, subject, html }: SendEmailParams) {
  // Try Resend first
  if (isResendEnabled && resend) {
    try {
      const { error } = await resend.emails.send({
        from: `ICSHSM 2026 <noreply@icshsm.org>`,
        to: [to],
        subject,
        html,
      });
      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn("[Email] Resend failed:", err.message || err);
    }
  }

  // Fallback to Gmail SMTP
  const transporter = getTransporter();
  if (!transporter) {
    const msg = "[Email] No email transport configured. " +
      "Set RESEND_API_KEY or GMAIL_USER+GMAIL_APP_PASSWORD in .env. " +
      "Email NOT sent.";
    console.warn(msg);
    return { success: false, error: msg };
  }

  try {
    await transporter.sendMail({
      from: `"ICSHSM 2026" <${SENDER_EMAIL}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (err: any) {
    console.error("[Email] Gmail SMTP failed:", err.message || err);
    return { success: false, error: err.message || "SMTP error" };
  }
}

// ── Public API ────────────────────────────────────────────────

export async function sendApprovalEmail(to: string, fullName: string) {
  try {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #059669;">Congratulations!</h2>
        <p>Dear ${fullName},</p>
        <p>Your registration for the <strong>International Conference on Social Sciences, Humanities, and Strategic Management (ICSHSM 2026)</strong> has been officially approved.</p>
        <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Status:</strong> Approved</p>
        </div>
        <p>We look forward to seeing you at the conference!</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #666;">This is an automated message. Please do not reply directly to this email.</p>
      </div>
    `;
    return await sendEmail({ to, subject: "Registration Approved - ICSHSM 2026", html });
  } catch (error: any) {
    console.error('[Email] Approval error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendSubmissionConfirmation(to: string, fullName: string, isAbstract: boolean = false) {
  try {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #2563eb;">Submission Received</h2>
        <p>Dear ${fullName},</p>
        <p>Thank you for your ${isAbstract ? 'abstract submission' : 'registration'} for <strong>ICSHSM 2026</strong>.</p>
        <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Status:</strong> Under Review</p>
        </div>
        <p>Our team will review your submission and contact you shortly with further instructions.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #666;">This is an automated message. Please do not reply directly to this email.</p>
      </div>
    `;
    const subject = isAbstract ? `Abstract Received - ${fullName}` : `Registration Received - ${fullName}`;
    return await sendEmail({ to, subject, html });
  } catch (error: any) {
    console.error('[Email] Confirmation error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendNewsletterWelcome(to: string) {
  try {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #8b5cf6;">Welcome Aboard!</h2>
        <p>Hello,</p>
        <p>Thank you for subscribing to the <strong>ICSHSM 2026</strong> newsletter.</p>
        <p>You will now receive the latest updates, announcements, and deadlines directly in your inbox.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #666;">You are receiving this because you subscribed on our website.</p>
      </div>
    `;
    return await sendEmail({ to, subject: "Welcome to ICSHSM 2026 Newsletter", html });
  } catch (error: any) {
    console.error('[Email] Newsletter error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendBulkNewsletter(subject: string, html: string, recipients: string[]) {
  try {
    for (const to of recipients) {
      await sendEmail({ to, subject, html });
    }
    return { success: true };
  } catch (error: any) {
    console.error('[Email] Bulk error:', error);
    return { success: false, error: error.message };
  }
}
