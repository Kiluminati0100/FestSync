// Verification code utilities — server-only.
import { db } from "@/lib/db";

const CODE_TTL_MINUTES = 15;
const RESEND_COOLDOWN_SECONDS = 60;

export function generate6DigitCode(): string {
  const n = Math.floor(Math.random() * 1_000_000);
  return String(n).padStart(6, "0");
}

export async function createVerificationCode(userId: string): Promise<{ code: string; expiry: Date }> {
  const code = generate6DigitCode();
  const now = new Date();
  const expiry = new Date(now.getTime() + CODE_TTL_MINUTES * 60 * 1000);
  await db.user.update({ where: { id: userId }, data: { verificationCode: code, verificationCodeExpiry: expiry } });
  return { code, expiry };
}

export type VerifyResult = { success: boolean; error?: string };

export async function verifyCode(userId: string, code: string): Promise<VerifyResult> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { verificationCode: true, verificationCodeExpiry: true } });
  if (!user) return { success: false, error: "Account not found." };
  if (!user.verificationCode) return { success: false, error: "No code requested. Please request a new code." };
  if (user.verificationCode !== code) return { success: false, error: "Invalid code." };
  if (!user.verificationCodeExpiry || user.verificationCodeExpiry < new Date()) return { success: false, error: "Code expired. Please request a new code." };
  // Success: clear the code + mark email verified.
  await db.user.update({ where: { id: userId }, data: { verificationCode: null, verificationCodeExpiry: null, emailVerified: new Date() } });
  return { success: true };
}

export function resendCooldownSeconds(expiry: Date | null | undefined): number {
  if (!expiry) return 0;
  const created = expiry.getTime() - CODE_TTL_MINUTES * 60 * 1000;
  const elapsed = (Date.now() - created) / 1000;
  const remaining = RESEND_COOLDOWN_SECONDS - elapsed;
  return Math.max(0, Math.ceil(remaining));
}