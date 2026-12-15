// Shared email utilities — validation + SMTP sending (Nodemailer).
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COLLEGE_TLDS = [".edu", ".edu.in", ".ac.in", ".ac.", ".res.in"];

export function isValidEmail(email: string): boolean {
  if (!email) return false;
  return EMAIL_REGEX.test(email.trim().toLowerCase());
}
export function isCollegeEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  if (!isValidEmail(e)) return false;
  const domain = e.split("@")[1] ?? "";
  return COLLEGE_TLDS.some((tld) => domain.endsWith(tld));
}
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}