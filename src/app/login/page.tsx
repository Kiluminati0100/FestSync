"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Loader2, LogIn, AlertCircle, Mail, ArrowLeft, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/festsync/logo";
import { GoogleButton } from "@/components/festsync/google-button";
import { ReCaptcha, type ReCaptchaRef } from "@/components/festsync/recaptcha";
import { isValidEmail } from "@/lib/email";

const ERROR_MESSAGES: Record<string, string> = {
  AdminOnly: "That area is restricted. Log in with an administrator account.",
  BannedAccount: "Your account has been suspended. Contact support@festsync.in.",
  CredentialsSignin: "Invalid email or password. Please try again.",
  Account: "Your account is not available. Please contact support.",
};

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";
  const errorParam = params.get("error");
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCaptchaRef>(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({ email: false });
  const [error, setError] = useState<string | null>(errorParam ? ERROR_MESSAGES[errorParam] ?? "Sign-in failed. Please try again." : null);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => { if (resendCountdown <= 0) return; const t = setTimeout(() => setResendCountdown((c) => c - 1), 1000); return () => clearTimeout(t); }, [resendCountdown]);

  const emailInvalid = touched.email && email.length > 0 && !isValidEmail(email);
  const canSubmitStep1 = isValidEmail(email) && password.length >= 1 && captchaToken && !loading;
  const canSubmitStep2 = /^\d{6}$/.test(code) && !loading;

  async function onSendCode(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ email: true }); setError(null);
    if (!isValidEmail(email)) { setError("Please enter a valid email address."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, captchaToken }) });
      const data = await res.json();
      if (res.status === 403) { setError(data?.error ?? "Please complete the CAPTCHA."); recaptchaRef.current?.reset(); setCaptchaToken(null); setLoading(false); return; }
      if (res.status === 429) { setError(data?.error ?? "Please wait a minute before requesting another code."); setLoading(false); return; }
      if (!res.ok) { setError(data?.error ?? "Invalid email or password."); setLoading(false); return; }
      setStep(2); setResendCountdown(60); setCode(""); setLoading(false);
    } catch { setError("Something went wrong. Please try again."); setLoading(false); }
  }

  const onResend = useCallback(async () => {
    if (resendCountdown > 0 || loading) return;
    setError(null); setLoading(true);
    try {
      const res = await fetch("/api/auth/send-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (res.status === 429) setError(data?.error ?? "Please wait before requesting another code.");
      else if (!res.ok) setError(data?.error ?? "Could not resend the code.");
      else { setResendCountdown(60); setCode(""); }
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }, [email, password, resendCountdown, loading]);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (!/^\d{6}$/.test(code)) { setError("Please enter the 6-digit code."); return; }
    setLoading(true);
    try {
      const res = await signIn("credentials", { email, password, code, redirect: false });
      if (!res || res.error) { setError("Invalid or expired code. Please try again."); setLoading(false); return; }
      const r = await fetch("/api/auth/session");
      const s = await r.json();
      const role = s?.user?.role;
      router.push(role === "ADMIN" ? "/admin" : callbackUrl); router.refresh();
    } catch { setError("Something went wrong. Please try again."); setLoading(false); }
  }

  function backToStep1() { setStep(1); setCode(""); setError(null); setResendCountdown(0); recaptchaRef.current?.reset(); setCaptchaToken(null); }

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0" aria-hidden><div className="neon-orb neon-orb-1 size-56 left-[-2rem] top-[-2rem]" /><div className="neon-orb neon-orb-2 size-56 right-[-2rem] bottom-[-2rem]" /></div>
      <div className="relative w-full max-w-[400px]">
        <div className="mb-6 flex justify-center"><Logo className="text-2xl" /></div>
        <div className="festsync-card p-6">
          <div className="mb-4 flex items-center gap-2 text-xs">
            <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold ${step === 1 ? "festsync-gradient text-white" : "bg-primary/20 text-cyan-300"}`}>1</span>
            <span className={step === 1 ? "font-semibold text-foreground" : "text-muted-foreground"}>Credentials</span>
            <span className="h-px flex-1 bg-border" />
            <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold ${step === 2 ? "festsync-gradient text-white" : "bg-muted text-muted-foreground"}`}>2</span>
            <span className={step === 2 ? "font-semibold text-foreground" : "text-muted-foreground"}>Verify</span>
          </div>
          {step === 1 ? (
            <>
              <h1 className="text-xl font-extrabold tracking-tight">Log in</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter your credentials to receive a verification code.</p>
              {error && (<div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div>)}
              <div className="mt-5"><GoogleButton redirectTo={callbackUrl} onError={setError} /></div>
              <div className="my-4 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">or</span><span className="h-px flex-1 bg-border" /></div>
              <form onSubmit={onSendCode} className="space-y-4" noValidate>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1.5"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} onBlur={() => setTouched({ email: true })} placeholder="you@college.in" className="pl-9" aria-invalid={emailInvalid} /></div>
                  {emailInvalid && (<p className="mt-1.5 text-xs text-destructive">Please enter a valid email address.</p>)}
                </div>
                <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} className="mt-1.5" /></div>
                <div className="flex justify-center overflow-x-auto"><ReCaptcha recaptchaRef={recaptchaRef} onChange={(token) => setCaptchaToken(token)} onExpired={() => setCaptchaToken(null)} /></div>
                <Button type="submit" className="w-full festsync-primary border-0" size="lg" disabled={!canSubmitStep1}>{loading ? (<><Loader2 className="size-4 animate-spin" /> Sending code…</>) : (<><LogIn className="size-4" /> Continue</>)}</Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-xl font-extrabold tracking-tight">Verify your login</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter the 6-digit code sent to <span className="font-semibold text-cyan-300">{email}</span></p>
              {error && (<div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div>)}
              <form onSubmit={onVerify} className="mt-5 space-y-4" noValidate>
                <div>
                  <Label htmlFor="code" className="flex items-center gap-1.5"><KeyRound className="size-3.5 text-cyan-400" />Verification code</Label>
                  <Input id="code" type="text" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoFocus value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(null); }} placeholder="------" className="mt-1.5 h-14 text-center text-2xl font-bold tracking-[0.5em]" />
                  <p className="mt-1.5 text-center text-xs text-muted-foreground">The code expires in 15 minutes.</p>
                </div>
                <Button type="submit" className="w-full festsync-primary border-0" size="lg" disabled={!canSubmitStep2}>{loading ? (<><Loader2 className="size-4 animate-spin" /> Verifying…</>) : (<><ShieldCheck className="size-4" /> Verify &amp; log in</>)}</Button>
              </form>
              <div className="mt-4 flex flex-col items-center gap-2 text-sm">
                {resendCountdown > 0 ? (<span className="text-muted-foreground">Resend code in {resendCountdown}s</span>) : (<button type="button" onClick={onResend} disabled={loading} className="font-semibold text-cyan-300 hover:underline disabled:opacity-50">Resend code</button>)}
                <button type="button" onClick={backToStep1} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3" />Use a different account</button>
              </div>
            </>
          )}
        </div>
        {step === 1 && (<p className="mt-5 text-center text-sm text-muted-foreground">New to FestSync? <Link href="/signup" className="font-semibold text-cyan-300 hover:underline">Create a free account</Link></p>)}
      </div>
    </div>
  );
}