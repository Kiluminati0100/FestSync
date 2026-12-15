// Server-side Google reCAPTCHA v2 verification.
const SECRET = process.env.RECAPTCHA_SECRET_KEY || "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe";

export async function verifyRecaptcha(token: string | null | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${SECRET}&response=${token}`,
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}