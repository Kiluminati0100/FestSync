import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { isValidEmail, normalizeEmail } from "@/lib/email";
import { sendEmail, verificationEmailHtml, verificationEmailText } from "@/lib/email-server";
import { createVerificationCode } from "@/lib/verification";
import { verifyRecaptcha } from "@/lib/recaptcha";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name: string = (body.name ?? "").trim();
    const email: string = normalizeEmail(body.email ?? "");
    const password: string = body.password ?? "";
    const role: string = body.role ?? "GUEST";
    const city: string = (body.city ?? "").trim() || "Other";
    const college: string = (body.college ?? "").trim();
    const captchaToken = body?.captchaToken ?? null;

    const captchaOk = await verifyRecaptcha(captchaToken);
    if (!captchaOk) {
      return NextResponse.json(
        { error: "Please complete the CAPTCHA." },
        { status: 403 }
      );
    }

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (!["GUEST", "ORGANIZER"].includes(role)) {
      return NextResponse.json(
        { error: "Self-signup is only available for Guest or Organiser." },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = await db.user.create({
      data: { name, email, passwordHash, role, city, college: college || null, emailVerified: null },
      select: { id: true, name: true, email: true, role: true },
    });

    const { code } = await createVerificationCode(user.id);
    await sendEmail({
      to: user.email,
      subject: "Your FestSync login code",
      html: verificationEmailHtml(code),
      text: verificationEmailText(code),
    });

    return NextResponse.json({ ok: true, user });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Server error" },
      { status: 500 }
    );
  }
}