"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Loader2, UserPlus, Ticket, Rocket, Info, Mail, GraduationCap, AlertCircle, ArrowLeft, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/festsync/logo";
import { GoogleButton } from "@/components/festsync/google-button";
import { ReCaptcha, type ReCaptchaRef } from "@/components/festsync/recaptcha";
import { isValidEmail, isCollegeEmail } from "@/lib/email";
import { ALL_CITIES } from "@/lib/cities";

const ROLES = [
  { id: "GUEST", title: "Guest", blurb: "Browse the calendar, grab free or paid tickets, track your bookings.", icon: Ticket },
  { id: "ORGANIZER", title: "Organiser", blurb: "Everything a guest gets, plus post events, see registrations and revenue.", icon: Rocket },
] as const;

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<"GUEST" | "ORGANIZER">("GUEST");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [college, setCollege] = useState("");
  const [code, setCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCaptchaRef>(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({ email: false });
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => { if (resendCountdown <= 0) return; const t = setTimeout(() => setResendCountdown((c) => c - 1), 1000); return () => clearTimeout(t); }, [resendCountdown]);

  const emailInvalid = touched.email && email.length > 0 && !isValidEmail(email);
  const collegeEmail = isCollegeEmail(email);
  const canSubmitStep1 = isValidEmail(email) && password.length >= 6 && name.trim().length > 0 && captchaToken && !loading;
  const canSubmitStep2 = /^\d{6}$/.test(code) && !loading;

  async function onCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ email: true }); setError(null);
    if (!isValidEmail(email)) { setError("Please enter a valid email address."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, role, city, college, captchaToken }) });
      const data = await res.json();
      if (res.status === 403) { setError(data?.error ?? "Please complete the CAPTCHA."); recaptchaRef.current?.reset(); setCaptchaToken(null); setLoading(false); return; }
      if (res.status === 409) { setError("An account with that email already exists. Log in instead."); setLoading(false); return; }
      if (!res.ok) { setError(data?.error ?? "Could not create account."); setLoading(false); return; }
      setStep(2); setResendCountdown(60); setCode(""); setLoading(false);
    } catch { setError("Something went wrong. Please try again."); setLoading(false); }
  }

  const onResend = useCallback(async () => {
    if (resendCountdown > 0 || loading) return;
    setError(null); setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-signup", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (res.status === 429) setError(data?.error ?? "Please wait before requesting another code.");
      else if (!res.ok) setError(data?.error ?? "Could not resend the code.");
      else { setResendCountdown(60); setCode(""); }
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }, [email, resendCountdown, loading]);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (!/^\d{6}$/.test(code)) { setError("Please enter the 6-digit code."); return; }
    setLoading(true);
    try {
      const res = await signIn("credentials", { email, password, code, redirect: false });
      if (!res || res.error) { setError("Invalid or expired code. Please try again."); setLoading(false); return; }
      router.push("/dashboard"); router.refresh();
    } catch { setError("Something went wrong. Please try again."); setLoading(false); }
  }

  function backToStep1() { setStep(1); setCode(""); setError(null); setResendCountdown(0); recaptchaRef.current?.reset(); setCaptchaToken(null); }

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0" aria-hidden><div className="neon-orb neon-orb-1 size-56 left-[-2rem] top-[-2rem]" /><div className="neon-orb neon-orb-2 size-56 right-[-2rem] bottom-[-2rem]" /></div>
      <div className="relative w-full max-w-[440px]">
        <div className="mb-6 flex justify-center"><Logo className="text-2xl" /></div>
        <div className="festsync-card p-6">
          <div className="mb-4 flex items-center gap-2 text-xs">
            <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold ${step === 1 ? "festsync-gradient text-white" : "bg-primary/20 text-cyan-300"}`}>1</span>
            <span className={step === 1 ? "font-semibold text-foreground" : "text-muted-foreground"}>Create account</span>
            <span className="h-px flex-1 bg-border" />
            <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold ${step === 2 ? "festsync-gradient text-white" : "bg-muted text-muted-foreground"}`}>2</span>
            <span className={step === 2 ? "font-semibold text-foreground" : "text-muted-foreground"}>Verify email</span>
          </div>
          {step === 1 ? (
            <>
              <h1 className="text-xl font-extrabold tracking-tight">Create your account</h1>
              <p className="mt-1 text-sm text-muted-foreground">Sign up as a guest or organiser. Free to start.</p>
              {error && (<div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div>)}
              <div className="mt-5"><GoogleButton redirectTo="/dashboard" onError={setError} /></div>
              <div className="my-4 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">or</span><span className="h-px flex-1 bg-border" /></div>
              <form onSubmit={onCreateAccount} className="space-y-4" noValidate>
                <div><Label htmlFor="name">Name</Label><Input id="name" type="text" required value={name} onChange={(e) => { setName(e.target.value); setError(null); }} className="mt-1.5" placeholder="Your name" /></div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1.5"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} onBlur={() => setTouched({ email: true })} placeholder="you@college.in" className="pl-9" aria-invalid={emailInvalid} /></div>
                  {emailInvalid && (<p className="mt-1.5 text-xs text-destructive">Please enter a valid email address.</p>)}
                  {!emailInvalid && collegeEmail && (<p className="mt-1.5 inline-flex items-center gap-1 text-xs text-cyan-300"><GraduationCap className="size-3.5" />College email detected — nice.</p>)}
                  {!emailInvalid && !collegeEmail && email.length > 0 && (<p className="mt-1.5 text-xs text-muted-foreground">Use your college email for the best experience.</p>)}
                </div>
                <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} className="mt-1.5" placeholder="Min 6 characters" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="city">City</Label><select id="city" value={city} onChange={(e) => setCity(e.target.value)} className="mt-1.5 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Other</option>{ALL_CITIES.map((c) => (<option key={c} value={c}>{c}</option>))}</select></div>
                  <div><Label htmlFor="college">College</Label><Input id="college" type="text" value={college} onChange={(e) => setCollege(e.target.value)} className="mt-1.5" placeholder="Optional" /></div>
                </div>
                <div>
                  <Label>Role</Label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {ROLES.map((r) => (
                      <button key={r.id} type="button" onClick={() => setRole(r.id)} className={cn("flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors", role === r.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                        <r.icon className={cn("size-4", role === r.id ? "text-cyan-300" : "text-muted-foreground")} />
                        <span className="text-sm font-semibold">{r.title}</span>
                        <span className="text-[10px] text-muted-foreground">{r.blurb}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-xs text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0 text-primary" /><div>The <span className="font-semibold">Admin</span> role is reserved &mdash; it cannot be self-registered.</div></div>
                <div className="flex justify-center overflow-x-auto"><ReCaptcha recaptchaRef={recaptchaRef} onChange={(token) => setCaptchaToken(token)} onExpired={() => setCaptchaToken(null)} /></div>
                <Button type="submit" className="w-full festsync-primary border-0" size="lg" disabled={!canSubmitStep1}>{loading ? (<><Loader2 className="size-4 animate-spin" /> Creating account…</>) : (<><UserPlus className="size-4" /> Create account</>)}</Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-xl font-extrabold tracking-tight">Verify your email</h1>
              <p className="mt-1 text-sm text-muted-foreground">We sent a 6-digit code to <span className="font-semibold text-cyan-300">{email}</span>. Enter it below to verify your account.</p>
              {error && (<div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div>)}
              <form onSubmit={onVerify} className="mt-5 space-y-4" noValidate>
                <div>
                  <Label htmlFor="code" className="flex items-center gap-1.5"><KeyRound className="size-3.5 text-cyan-400" />Verification code</Label>
                  <Input id="code" type="text" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoFocus value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(null); }} placeholder="------" className="mt-1.5 h-14 text-center text-2xl font-bold tracking-[0.5em]" />
                  <p className="mt-1.5 text-center text-xs text-muted-foreground">The code expires in 15 minutes.</p>
                </div>
                <Button type="submit" className="w-full festsync-primary border-0" size="lg" disabled={!canSubmitStep2}>{loading ? (<><Loader2 className="size-4 animate-spin" /> Verifying…</>) : (<><ShieldCheck className="size-4" /> Verify &amp; create account</>)}</Button>
              </form>
              <div className="mt-4 flex flex-col items-center gap-2 text-sm">
                {resendCountdown > 0 ? (<span className="text-muted-foreground">Resend code in {resendCountdown}s</span>) : (<button type="button" onClick={onResend} disabled={loading} className="font-semibold text-cyan-300 hover:underline disabled:opacity-50">Resend code</button>)}
                <button type="button" onClick={backToStep1} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3" />Use a different email</button>
              </div>
            </>
          )}
        </div>
        {step === 1 && (<p className="mt-5 text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-semibold text-cyan-300 hover:underline">Log in</Link></p>)}
      </div>
    </div>
  );
}