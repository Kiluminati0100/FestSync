import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizeEmail, isValidEmail } from "@/lib/email";
import { verifyCode, createVerificationCode, resendCooldownSeconds } from "@/lib/verification";
import { sendEmail, verificationEmailHtml, verificationEmailText } from "@/lib/email-server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email ?? "");
    const code = String(body?.code ?? "").trim();
    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Invalid email or code." }, { status: 400 });
    }
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Account not found. Please sign up again." }, { status: 404 });
    }
    const result = await verifyCode(user.id, code);
    if (!result.success) {
      return NextResponse.json({ error: result.error ?? "Invalid or expired code." }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email ?? "");
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Invalid email." }, { status: 400 });
    }
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    const cooldown = resendCooldownSeconds(user.verificationCodeExpiry);
    if (cooldown > 0) {
      return NextResponse.json({ error: `Please wait ${cooldown} second${cooldown === 1 ? "" : "s"} before requesting another code.` }, { status: 429 });
    }
    const { code } = await createVerificationCode(user.id);
    await sendEmail({ to: user.email, subject: "Your FestSync login code", html: verificationEmailHtml(code), text: verificationEmailText(code) });
    return NextResponse.json({ success: true, message: "A new code has been sent to your email." });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 });
  }
}