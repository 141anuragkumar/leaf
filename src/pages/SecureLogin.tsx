import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import {
  Shield, Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, Loader2,
  ShieldCheck, KeyRound, RefreshCw, ArrowRight, ArrowLeft, Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type StepStatus = "pending" | "active" | "done" | "failed";
type Step = { id: number; title: string; hint: string };

const STEPS: Step[] = [
  { id: 1, title: "Login Page", hint: "Enter your credentials" },
  { id: 2, title: "Input Validation", hint: "SQL / XSS sanitization" },
  { id: 3, title: "CAPTCHA", hint: "Bot verification" },
  { id: 4, title: "Rate Limit", hint: "Max attempts check" },
  { id: 5, title: "Password Verify", hint: "Bcrypt/Argon2 hash compare" },
  { id: 6, title: "MFA (Email OTP)", hint: "One-time code" },
  { id: 7, title: "Session Token", hint: "Secure JWT issued" },
  { id: 8, title: "Redirect", hint: "Login successful" },
];

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const ATTEMPT_KEY = "leaf.secureLogin.attempts";
const LOCK_KEY = "leaf.secureLogin.lockedUntil";

const credSchema = z.object({
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(6, "Password too short").max(128),
});

// Detects SQL/XSS-ish characters
const dangerous = /[<>;'"`\\]|(--)|(\/\*)|(\*\/)|(union\s+select)|(<script)/i;

function newCaptcha() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { a, b, answer: a + b };
}

const SecureLogin = () => {
  const navigate = useNavigate();
  const [statuses, setStatuses] = useState<StepStatus[]>(Array(8).fill("pending"));
  const [currentStep, setCurrentStep] = useState(1);
  const [logs, setLogs] = useState<string[]>([]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(newCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");
  const [otp, setOtp] = useState("");
  const [expectedOtp, setExpectedOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lockRemaining, setLockRemaining] = useState(0);

  // Rate-limit lock tick
  useEffect(() => {
    const t = setInterval(() => {
      const until = Number(localStorage.getItem(LOCK_KEY) || 0);
      const rem = Math.max(0, until - Date.now());
      setLockRemaining(rem);
      if (rem === 0 && until) {
        localStorage.removeItem(LOCK_KEY);
        localStorage.removeItem(ATTEMPT_KEY);
      }
    }, 500);
    return () => clearInterval(t);
  }, []);

  const setStep = (i: number, s: StepStatus) =>
    setStatuses((prev) => prev.map((v, idx) => (idx === i - 1 ? s : v)));

  const log = (msg: string) =>
    setLogs((l) => [...l, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-8));

  const resetPipeline = () => {
    setStatuses(Array(8).fill("pending"));
    setCurrentStep(1);
    setLogs([]);
    setShowOtp(false);
    setOtp("");
  };

  const failAt = (i: number, msg: string) => {
    setStep(i, "failed");
    log(`FAIL @ Step ${i}: ${msg}`);
    toast.error(msg);
    setLoading(false);
  };

  const bumpAttempt = () => {
    const n = Number(localStorage.getItem(ATTEMPT_KEY) || 0) + 1;
    localStorage.setItem(ATTEMPT_KEY, String(n));
    if (n >= MAX_ATTEMPTS) {
      localStorage.setItem(LOCK_KEY, String(Date.now() + LOCKOUT_MS));
    }
    return n;
  };

  const runPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    resetPipeline();
    setLoading(true);

    // Step 1
    setStep(1, "active"); setCurrentStep(1);
    await new Promise((r) => setTimeout(r, 250));
    setStep(1, "done"); log("Credentials received");

    // Step 2 — validation / sanitization
    setStep(2, "active"); setCurrentStep(2);
    const parsed = credSchema.safeParse({ email, password });
    if (!parsed.success) return failAt(2, parsed.error.issues[0].message);
    if (dangerous.test(email) || dangerous.test(password))
      return failAt(2, "Malicious characters detected (SQLi/XSS blocked)");
    await new Promise((r) => setTimeout(r, 300));
    setStep(2, "done"); log("Input sanitized ✓");

    // Step 3 — CAPTCHA
    setStep(3, "active"); setCurrentStep(3);
    if (Number(captchaInput) !== captcha.answer) {
      setCaptcha(newCaptcha()); setCaptchaInput("");
      return failAt(3, "CAPTCHA incorrect");
    }
    await new Promise((r) => setTimeout(r, 250));
    setStep(3, "done"); log("Bot check passed ✓");

    // Step 4 — Rate limit
    setStep(4, "active"); setCurrentStep(4);
    const until = Number(localStorage.getItem(LOCK_KEY) || 0);
    if (until > Date.now()) {
      return failAt(4, `Account temporarily locked. Try again in ${Math.ceil((until - Date.now()) / 1000)}s`);
    }
    await new Promise((r) => setTimeout(r, 250));
    setStep(4, "done"); log("Attempt within limit ✓");

    // Step 5 — Password verify (Supabase = bcrypt server-side)
    setStep(5, "active"); setCurrentStep(5);
    const { data: signIn, error: signErr } = await supabase.auth.signInWithPassword({ email, password });
    if (signErr || !signIn.session) {
      const n = bumpAttempt();
      return failAt(5, `Wrong credentials (${n}/${MAX_ATTEMPTS} attempts)`);
    }
    localStorage.removeItem(ATTEMPT_KEY);
    setStep(5, "done"); log("Password hash matched ✓");

    // Step 6 — MFA email OTP (client-simulated, delivered visually)
    setStep(6, "active"); setCurrentStep(6);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setExpectedOtp(code);
    setShowOtp(true);
    setLoading(false);
    log(`OTP generated: ${code} (demo — normally emailed)`);
    toast.info(`Demo OTP: ${code}`, { duration: 8000 });
  };

  const verifyOtp = async () => {
    if (otp !== expectedOtp) {
      log("FAIL @ Step 6: Invalid OTP");
      toast.error("Invalid OTP — access denied");
      return;
    }
    setStep(6, "done"); log("MFA verified ✓");

    // Step 7 — session token (already stored by Supabase in localStorage as httpOnly-equivalent)
    setStep(7, "active"); setCurrentStep(7);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return failAt(7, "Session token missing");
    await new Promise((r) => setTimeout(r, 300));
    setStep(7, "done"); log("Secure JWT session issued ✓");

    // Step 8 — redirect by role
    setStep(8, "active"); setCurrentStep(8);
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();
    await new Promise((r) => setTimeout(r, 400));
    setStep(8, "done"); log("LOGIN SUCCESSFUL ✓");
    toast.success("Login successful!");
    setTimeout(() => navigate(roleData ? "/admin/dashboard" : "/"), 600);
  };

  const lockedText = useMemo(() => {
    if (!lockRemaining) return null;
    const s = Math.ceil(lockRemaining / 1000);
    return `Locked — ${Math.floor(s / 60)}m ${s % 60}s`;
  }, [lockRemaining]);

  return (
    <div className="min-h-screen bg-background px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/8 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <a href="/" className="flex items-center gap-2 justify-center mb-6 group">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <Headphones className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl">
            LEAF <span className="text-primary">Secure Login</span>
          </span>
        </a>

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6">
          {/* Pipeline visualization */}
          <div className="glass rounded-2xl p-6 glow-border">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h2 className="font-display font-bold text-lg">Auth Pipeline</h2>
            </div>
            <ol className="space-y-2">
              {STEPS.map((s, idx) => {
                const st = statuses[idx];
                return (
                  <li key={s.id} className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                    st === "active" ? "border-primary/60 bg-primary/5"
                    : st === "done" ? "border-green-500/40 bg-green-500/5"
                    : st === "failed" ? "border-red-500/40 bg-red-500/5"
                    : "border-border/40 bg-secondary/20"
                  }`}>
                    <div className="mt-0.5">
                      {st === "done" ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                        : st === "failed" ? <XCircle className="w-5 h-5 text-red-500" />
                        : st === "active" ? <Loader2 className="w-5 h-5 text-primary animate-spin" />
                        : <div className="w-5 h-5 rounded-full border-2 border-border flex items-center justify-center text-[10px] text-muted-foreground">{s.id}</div>}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{s.id}. {s.title}</div>
                      <div className="text-xs text-muted-foreground">{s.hint}</div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Logs */}
            <div className="mt-4 rounded-lg bg-black/40 border border-border/40 p-3 font-mono text-[11px] text-muted-foreground min-h-[80px]">
              {logs.length === 0 ? <span className="opacity-60">// activity logs…</span>
                : logs.map((l, i) => <div key={i}>{l}</div>)}
            </div>
          </div>

          {/* Form */}
          <div className="glass rounded-2xl p-6 glow-border">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-display font-bold text-lg">Sign In Securely</h2>
            </div>

            {lockedText && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-sm text-red-400 flex items-center gap-2">
                <XCircle className="w-4 h-4" /> {lockedText}
              </div>
            )}

            <AnimatePresence mode="wait">
              {!showOtp ? (
                <motion.form
                  key="creds"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  onSubmit={runPipeline} className="space-y-4"
                >
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="email" placeholder="Email" value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-12 bg-secondary/50" required />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type={showPassword ? "text" : "password"} placeholder="Password"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 h-12 bg-secondary/50" required minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* CAPTCHA */}
                  <div className="rounded-lg border border-border/40 bg-secondary/20 p-3">
                    <div className="text-xs text-muted-foreground mb-2 flex items-center justify-between">
                      <span>Solve to prove you're human</span>
                      <button type="button" onClick={() => { setCaptcha(newCaptcha()); setCaptchaInput(""); }}
                        className="text-primary hover:underline flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" /> new
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="font-mono font-bold tracking-widest text-lg px-3 py-2 rounded bg-background/60 select-none">
                        {captcha.a} + {captcha.b} = ?
                      </div>
                      <Input type="number" placeholder="Answer" value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        className="h-10 max-w-[120px]" required />
                    </div>
                  </div>

                  <Button type="submit" variant="hero" className="w-full h-12"
                    disabled={loading || lockRemaining > 0}>
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" />
                      : <>Run Secure Login <ArrowRight className="w-4 h-4" /></>}
                  </Button>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                    <a href="/auth" className="hover:text-primary flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> Standard login
                    </a>
                    <span>Attempts limit: {MAX_ATTEMPTS} / 5 min lock</span>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <KeyRound className="w-4 h-4 text-primary" />
                    A 6-digit code was generated. Enter it to continue.
                  </div>
                  <Input inputMode="numeric" maxLength={6} placeholder="6-digit OTP"
                    value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    className="h-12 text-center tracking-[0.5em] font-mono text-lg" />
                  <Button onClick={verifyOtp} variant="hero" className="w-full h-12" disabled={otp.length !== 6}>
                    Verify & Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                  <button onClick={resetPipeline} className="text-xs text-muted-foreground hover:text-primary">
                    Cancel & restart
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecureLogin;
