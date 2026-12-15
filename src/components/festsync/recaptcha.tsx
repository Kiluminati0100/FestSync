"use client";
import ReCAPTCHA from "react-google-recaptcha";
import type ReCAPTCHAType from "react-google-recaptcha";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

export function ReCaptcha({ onChange, onExpired, recaptchaRef }: {
  onChange: (token: string | null) => void;
  onExpired?: () => void;
  recaptchaRef?: React.RefObject<ReCAPTCHAType | null>;
}) {
  return <ReCAPTCHA ref={recaptchaRef} sitekey={SITE_KEY} onChange={onChange} onExpired={onExpired} theme="dark" />;
}
export type ReCaptchaRef = ReCAPTCHAType;