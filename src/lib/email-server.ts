// Server-only email sending via Nodemailer.
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { isSmtpConfigured } from "@/lib/email-config";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || "FestSync <noreply@festsync.in>";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;
  const port = Number(SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST!,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER!, pass: SMTP_PASS! },
  });
  return transporter;
}

export async function sendEmail(opts: { to: string; subject: string; html: string; text: string }): Promise<void> {
  if (!isSmtpConfigured()) {
    // Dev mode: log the email to the server console so the developer can
    // retrieve the verification code.
    console.log(`\n[EMAIL-DEV] Email to: ${opts.to}`);
    console.log(`[EMAIL-DEV] Subject: ${opts.subject}`);
    console.log(`[EMAIL-DEV] Body:\n${opts.text}\n---`);
    return;
  }
  await getTransporter().sendMail({
    from: SMTP_FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });
}

export function verificationEmailHtml(code: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#0a0a12;font-family:Inter,Arial,sans-serif;color:#e5e5e5">
  <div style="max-width:480px;margin:0 auto;padding:32px">
    <div style="font-size:24px;font-weight:800;color:#6C19F8;margin-bottom:24px">FestSync</div>
    <h1 style="font-size:20px;font-weight:700;margin:0 0 16px">Your FestSync login code</h1>
    <p style="font-size:14px;color:#a1a1aa;margin:0 0 24px">Enter this code to complete your login. It expires in 15 minutes.</p>
    <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#6C19F8;text-align:center;padding:24px;background:#12121f;border:1px solid rgba(108,25,248,0.3);border-radius:12px;margin-bottom:24px">${code}</div>
    <p style="font-size:12px;color:#71717a;margin:0">If you didn\'t request this code, you can safely ignore this email.</p>
    <hr style="border:0;border-top:1px solid rgba(255,255,255,0.08);margin:24px 0">
    <p style="font-size:11px;color:#52525b;margin:0">© 2026 FestSync. Built for campus India.</p>
  </div></body></html>`;
}

export function verificationEmailText(code: string): string {
  return `FestSync\n\nYour FestSync login code: ${code}\n\nThis code expires in 15 minutes.\nIf you didn\'t request this code, you can safely ignore this email.\n\n© 2026 FestSync. Built for campus India.`;
}