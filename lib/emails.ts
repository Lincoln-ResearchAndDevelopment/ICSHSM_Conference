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

  const reason = !transporter
    ? `Gmail not configured: ${_transporterError || "check GMAIL_USER + GMAIL_APP_PASSWORD"}`
    : "All transports failed";
  console.warn(`[Email] SKIPPED "${subject}" to ${to} — ${reason}`);
  return { success: false, error: reason };
}

// ── Footer signature block ───────────────────────────────────
const EMAIL_FOOTER = `
<hr style="border: 0; border-top: 1px solid #eee; margin: 24px 0;">
<p style="margin: 0 0 4px; font-size: 13px; font-weight: 700; color: #9b1d20;">Conference Secretariat</p>
<p style="margin: 0 0 2px; font-size: 12px; color: #333;">1st International Conference on Sustainable Healthcare and Health Systems Management (ICSHSM 2026)</p>
<p style="margin: 0; font-size: 12px; color: #666;">
  Email: <a href="mailto:info@icshsm.org" style="color: #9b1d20;">info@icshsm.org</a> ·
  <a href="mailto:idrisahmed@lincoln.edu.my" style="color: #9b1d20;">idrisahmed@lincoln.edu.my</a>
</p>
`;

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
      ${EMAIL_FOOTER}
    </div>
  `;
  return await sendEmail({ to, subject: "Registration Approved - ICSHSM 2026", html });
}

/**
 * Send confirmation email with context-aware text.
 * @param type - "registration" | "abstract" | "both"
 */
export async function sendSubmissionConfirmation(
  to: string,
  fullName: string,
  type: "registration" | "abstract" | "both" = "registration"
) {
  const isReg = type === "registration";
  const isAbs = type === "abstract";
  const isBoth = type === "both";

  const subject = isAbs
    ? `Abstract Submission Received - ${fullName}`
    : isBoth
    ? `Registration & Abstract Received - ${fullName}`
    : `Registration Received - ${fullName}`;

  const heading = isAbs
    ? "Abstract Submission Received"
    : isBoth
    ? "Registration & Abstract Submission Received"
    : "Registration Received";

  const body = isAbs
    ? `<p>Dear ${fullName},</p>
       <p>Thank you for submitting your abstract to the <strong>1st International Conference on Sustainable Healthcare and Health Systems Management (ICSHSM 2026)</strong>.</p>
       <p>We are pleased to confirm that your abstract has been successfully received and has been forwarded to the Scientific Committee for review.</p>
       <p>You can expect to receive an acknowledgement of abstract review and acceptance decision after the evaluation process.</p>`

    : isBoth
    ? `<p>Dear ${fullName},</p>
       <p>Thank you for registering for <strong>ICSHSM 2026</strong> and for submitting your abstract.</p>
       <p>We are pleased to confirm that your registration and abstract have been successfully received. Your submission has been forwarded to the Scientific Committee for review.</p>
       <p>You can expect to receive:</p>
       <ul style="padding-left: 20px; color: #333; font-size: 14px;">
         <li style="margin-bottom: 8px;">An acknowledgement of abstract review and acceptance decision after the evaluation process.</li>
         <li style="margin-bottom: 8px;">Further information regarding conference registration, presentation guidelines, and the conference programme in due course.</li>
       </ul>`

    : `<p>Dear ${fullName},</p>
       <p>Thank you for registering for the <strong>1st International Conference on Sustainable Healthcare and Health Systems Management (ICSHSM 2026)</strong>.</p>
       <p>We are pleased to confirm that your registration has been successfully received.</p>
       <p>Further information regarding the conference programme and presentation guidelines will be shared in due course.</p>`;

  const closing = isAbs
    ? `<p>If any additional information or revisions are required, a member of the conference secretariat will contact you.</p>
       <p>We sincerely appreciate your interest in participating in ICSHSM 2026 and look forward to welcoming you to this inaugural international conference.</p>
       <p>Should you have any questions, please do not hesitate to contact the Conference Secretariat.</p>`
    : isBoth
    ? `<p>If any additional information or revisions are required, a member of the conference secretariat will contact you.</p>
       <p>We sincerely appreciate your interest in participating in ICSHSM 2026 and look forward to welcoming you to this inaugural international conference.</p>
       <p>Should you have any questions, please do not hesitate to contact the Conference Secretariat.</p>`
    : `<p>We look forward to welcoming you to this inaugural international conference.</p>
       <p>Should you have any questions, please do not hesitate to contact the Conference Secretariat.</p>`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #2563eb; margin-top: 0;">${heading}</h2>
      ${body}
      <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Status:</strong> Under Review</p>
      </div>
      ${closing}
      ${EMAIL_FOOTER}
    </div>
  `;

  return await sendEmail({ to, subject, html });
}

export async function sendNewsletterWelcome(to: string) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #8b5cf6;">Welcome Aboard!</h2>
      <p>Hello,</p>
      <p>Thank you for subscribing to the <strong>ICSHSM 2026</strong> newsletter.</p>
      <p>You will now receive the latest updates directly in your inbox.</p>
      ${EMAIL_FOOTER}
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
