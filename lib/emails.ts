/**
 * ICSHSM 2026 — Email Module
 *
 * PRIMARY: Gmail SMTP with App Password (no domain verification needed)
 *   Requires: GMAIL_USER + GMAIL_APP_PASSWORD in .env
 *   Setup: https://myaccount.google.com/apppasswords
 *
 * OPTIONAL: Resend (resend.com) — only if RESEND_API_KEY is set AND domain verified
 *
 * Emails are NON-BLOCKING — form submissions succeed regardless of email status.
 */

import nodemailer from 'nodemailer';
import { Resend } from 'resend';

// ── Gmail SMTP (primary) — lazy to avoid import-time crash ──
let _transporter: nodemailer.Transporter | null | undefined;
let _transporterError: string | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (_transporter === undefined) {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) {
      _transporterError = "GMAIL_USER and/or GMAIL_APP_PASSWORD not set in .env";
      _transporter = null;
    } else {
      try {
        _transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user, pass },
        });
        console.log(`[Email] Gmail SMTP ready — ${user}`);
      } catch (err: any) {
        _transporterError = err.message || "Unknown transport error";
        _transporter = null;
      }
    }
  }
  return _transporter;
}

// ── Resend (optional) ─────────────────────────────────────────
const resendKey = process.env.RESEND_API_KEY;
const isResendEnabled = !!(resendKey && !resendKey.includes("PASTE_YOUR") && resendKey !== "");
const resend = isResendEnabled ? new Resend(resendKey) : null;

const SENDER_EMAIL = process.env.GMAIL_USER || "noreply@icshsm.org";

// ── Unified send — Gmail first, Resend fallback ───────────────
interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail({ to, subject, html }: SendEmailParams) {
  // 1. Try Gmail SMTP (primary — no domain verification needed)
  const transporter = getTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"ICSHSM 2026" <${SENDER_EMAIL}>`,
        to,
        subject,
        html,
      });
      console.log(`[Email] Sent "${subject}" to ${to} via Gmail`);
      return { success: true };
    } catch (err: any) {
      console.warn(`[Email] Gmail failed for "${subject}":`, err.message || err);
    }
  }

  // 2. Try Resend as fallback
  if (isResendEnabled && resend) {
    try {
      const { error } = await resend.emails.send({
        from: `ICSHSM 2026 <onboarding@resend.dev>`,
        to: [to],
        subject,
        html,
      });
      if (error) throw error;
      console.log(`[Email] Sent "${subject}" to ${to} via Resend`);
      return { success: true };
    } catch (err: any) {
      console.warn(`[Email] Resend failed for "${subject}":`, err.message || err);
    }
  }

  // 3. Nothing worked — log why
  const reason = !transporter
    ? `Gmail not configured: ${_transporterError || "check GMAIL_USER + GMAIL_APP_PASSWORD"}`
    : "All transports failed";
  console.warn(`[Email] SKIPPED "${subject}" to ${to} — ${reason}`);
  // Email is non-blocking — return "success" so forms don't error
  return { success: false, error: reason };
}

// ── Public API ────────────────────────────────────────────────

export async function sendApprovalEmail(to: string, fullName: string) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #059669;">Congratulations!</h2>
      <p>Dear ${fullName},</p>
      <p>Your registration for <strong>ICSHSM 2026</strong> has been officially approved.</p>
      <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Status:</strong> Approved</p>
      </div>
      <p>We look forward to seeing you at the conference!</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">ICSHSM 2026 — Lincoln University College, Nigeria</p>
    </div>
  `;
  return await sendEmail({ to, subject: "Registration Approved - ICSHSM 2026", html });
}

export async function sendSubmissionConfirmation(to: string, fullName: string, isAbstract: boolean = false) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #2563eb;">Submission Received</h2>
      <p>Dear ${fullName},</p>
      <p>Thank you for your ${isAbstract ? 'abstract submission' : 'registration'} for <strong>ICSHSM 2026</strong>.</p>
      <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Status:</strong> Under Review</p>
      </div>
      <p>Our team will review your submission and contact you shortly.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">ICSHSM 2026 — Lincoln University College, Nigeria</p>
    </div>
  `;
  const subject = isAbstract ? `Abstract Received - ${fullName}` : `Registration Received - ${fullName}`;
  return await sendEmail({ to, subject, html });
}

export async function sendNewsletterWelcome(to: string) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #8b5cf6;">Welcome Aboard!</h2>
      <p>Hello,</p>
      <p>Thank you for subscribing to the <strong>ICSHSM 2026</strong> newsletter.</p>
      <p>You will now receive the latest updates directly in your inbox.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">ICSHSM 2026 — Lincoln University College, Nigeria</p>
    </div>
  `;
  return await sendEmail({ to, subject: "Welcome to ICSHSM 2026 Newsletter", html });
}

export async function sendBulkNewsletter(subject: string, html: string, recipients: string[]) {
  let sent = 0;
  for (const to of recipients) {
    const result = await sendEmail({ to, subject, html });
    if (result.success) sent++;
  }
  return { success: sent > 0, sent, total: recipients.length };
}
