import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { normalizeEmail, isValidEmail } from "@/lib/email";
import {
  sendEmail,
  verificationEmailHtml,
  verificationEmailText,
} from "@/lib/email-server";
import { createVerificationCode, resendCooldownSeconds } from "@/lib/verification";
import { verifyRecaptcha } from "@/lib/recaptcha";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email ?? "");
    const password = body?.password ?? "";
    const captchaToken = body?.captchaToken ?? null;

    if (!isValidEmail(email) || !password) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordOk = bcrypt.compareSync(password, user.passwordHash);
    if (!passwordOk) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.banned) {
      return NextResponse.json(
        { error: "This account has been suspended. Contact support@festsync.in." },
        { status: 403 }
      );
    }

    const hasPendingCode =
      user.verificationCode &&
      user.verificationCodeExpiry &&
      user.verificationCodeExpiry > new Date();
    if (!hasPendingCode) {
      const captchaOk = await verifyRecaptcha(captchaToken);
      if (!captchaOk) {
        return NextResponse.json(
          { error: "Please complete the CAPTCHA." },
          { status: 403 }
        );
      }
    }

    const cooldown = resendCooldownSeconds(user.verificationCodeExpiry);
    if (cooldown > 0) {
      return NextResponse.json(
        { error: `Please wait ${cooldown} second${cooldown === 1 ? "" : "s"} before requesting another code.` },
        { status: 429 }
      );
    }

    const { code } = await createVerificationCode(user.id);

    await sendEmail({
      to: user.email,
      subject: "Your FestSync login code",
      html: verificationEmailHtml(code),
      text: verificationEmailText(code),
    });

    return NextResponse.json({
      success: true,
      message: "A 6-digit code has been sent to your email.",
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Server error" },
      { status: 500 }
    );
  }
}