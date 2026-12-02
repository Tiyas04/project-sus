"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Lock, UserPlus } from "lucide-react";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "request";

function GoogleGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.93.46 3.76 1.28 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlStatus = searchParams.get("status");
  const urlMessage = searchParams.get("message");

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signInBanner, setSignInBanner] = useState<{
    kind: "pending" | "err" | "no_account";
    text: string;
  } | null>(() => {
    if (!urlMessage) return null;
    return {
      kind: urlStatus === "pending" ? "pending" : "err",
      text: urlMessage,
    };
  });
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (urlStatus) return;
    let active = true;
    fetch("/api/auth/me?optional=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (active && data?.user) {
          router.replace("/admin");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router, urlStatus]);

  const [reqForm, setReqForm] = useState({
    name: "",
    email: "",
    affiliation: "",
    password: "",
    requestNote: "",
  });
  const [reqMessage, setReqMessage] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const handleGoogleSignIn = async () => {
    setSignInBanner(null);
    setReqMessage(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setSignInBanner({
        kind: "err",
        text: "Supabase Auth is not configured (missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY).",
      });
      return;
    }

    setGoogleBusy(true);
    const redirectTo = new URL("/auth/callback", window.location.origin).toString();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });
    if (error) {
      setGoogleBusy(false);
      setSignInBanner({
        kind: "err",
        text: error.message || "Unable to start Google sign-in.",
      });
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setSignInBanner(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        user?: { role: "admin" | "student_body" };
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.user) {
        if (data.code === "PENDING_APPROVAL") {
          setSignInBanner({
            kind: "pending",
            text:
              data.error ||
              "Your login access request is pending admin approval.",
          });
        } else if (data.code === "NO_ACCOUNT") {
          setSignInBanner({
            kind: "no_account",
            text: data.error || "No approved account found for this email.",
          });
        } else {
          setSignInBanner({
            kind: "err",
            text: data.error || "Sign-in failed.",
          });
        }
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setSignInBanner({
        kind: "err",
        text: "Network error while signing in.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestAccess = async (e: FormEvent) => {
    e.preventDefault();
    setReqMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqForm),
      });

      const data = (await res.json()) as {
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setReqMessage({
          kind: "err",
          text: data.error || "Could not submit login request.",
        });
        return;
      }

      setReqMessage({
        kind: "ok",
        text:
          data.message ||
          "Your editorial login request is pending admin approval. You can sign in after Admin approves it.",
      });
      setReqForm({
        name: "",
        email: "",
        affiliation: "",
        password: "",
        requestNote: "",
      });
    } catch {
      setReqMessage({
        kind: "err",
        text: "Network error while submitting request.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="border-2 border-ink bg-warm-white p-8 shadow-[6px_6px_0_#2A1B18]">
        <div className="space-y-3 text-center">
          <SectionLabel text="Admin & Editorial Team" tone="teal" />
          <h1 className="font-serif text-3xl text-ink">ECE-RNC Editorial Portal</h1>
          <p className="text-xs leading-relaxed text-muted">
            Sign in with Google or an approved <strong>Admin</strong> /{" "}
            <strong>Editorial Team</strong> account. First-time sign-ins create
            a pending request until approved by an Admin.
          </p>
        </div>

        {/* Google Sign-In via Supabase Auth */}
        <div className="mt-6">
          <button
            type="button"
            disabled={googleBusy || submitting}
            onClick={handleGoogleSignIn}
            className="inline-flex w-full items-center justify-center gap-2.5 border-2 border-ink bg-paper-light px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_#2A1B18] transition hover:bg-theme-secondary hover:text-theme-secondary-fg disabled:opacity-60"
          >
            <GoogleGlyph />
            {googleBusy
              ? "Redirecting to Google..."
              : "Continue with Google (Supabase Auth)"}
          </button>
        </div>

        <div className="my-5 flex items-center gap-3">
          <span className="h-[1px] flex-1 bg-rule" />
          <span className="font-mono text-[10px] font-bold uppercase text-muted">
            OR EMAIL CREDENTIALS
          </span>
          <span className="h-[1px] flex-1 bg-rule" />
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border-2 border-ink bg-paper">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`px-3 py-2.5 font-mono text-xs font-bold uppercase transition ${
              mode === "signin"
                ? "bg-theme-primary text-theme-primary-fg"
                : "text-ink hover:bg-paper-deep"
            }`}
          >
            Team Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("request")}
            className={`border-l-2 border-ink px-3 py-2.5 font-mono text-xs font-bold uppercase transition ${
              mode === "request"
                ? "bg-theme-secondary text-theme-secondary-fg"
                : "text-ink hover:bg-paper-deep"
            }`}
          >
            Request Login Access
          </button>
        </div>

        {mode === "signin" ? (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-xs font-bold uppercase text-ink"
              >
                Team Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@ece-rnc.nitr.ac.in"
                className="mt-1.5 w-full border-2 border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block font-mono text-xs font-bold uppercase text-ink"
              >
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full border-2 border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            {signInBanner && (
              <div
                className={`border-2 border-ink p-3 text-xs font-medium ${
                  signInBanner.kind === "pending"
                    ? "bg-mustard text-ink"
                    : "bg-red/10 text-red"
                }`}
              >
                <p className="flex items-start gap-2">
                  {signInBanner.kind === "pending" && (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{signInBanner.text}</span>
                </p>
                {signInBanner.kind === "no_account" && (
                  <button
                    type="button"
                    onClick={() => {
                      setReqForm((prev) => ({ ...prev, email }));
                      setMode("request");
                    }}
                    className="mt-2 border border-ink bg-warm-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-mustard"
                  >
                    Request Login Access for This Email &rarr;
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink bg-theme-primary px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] hover:bg-theme-primary-dark disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {submitting ? "Signing In..." : "Sign In to Editorial Studio"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestAccess} className="mt-6 space-y-4">
            <div className="border border-ink bg-paper p-3 text-xs text-ink-muted">
              Submitting creates a <strong className="text-ink">Pending</strong>{" "}
              request for the Admin. Once approved, sign in using your email and
              password.
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-ink">
                  Full Name
                </label>
                <input
                  required
                  value={reqForm.name}
                  onChange={(e) =>
                    setReqForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Your Name"
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-ink">
                  Batch / Cell Role
                </label>
                <input
                  required
                  value={reqForm.affiliation}
                  onChange={(e) =>
                    setReqForm((p) => ({ ...p, affiliation: e.target.value }))
                  }
                  placeholder="ECE '27 · Editorial"
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-ink">
                Email Address
              </label>
              <input
                type="email"
                required
                value={reqForm.email}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="you@nitrkl.ac.in"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-ink">
                Choose Password (8+ characters)
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={reqForm.password}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="••••••••"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-ink">
                Note for Admin (optional)
              </label>
              <input
                value={reqForm.requestNote}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, requestNote: e.target.value }))
                }
                placeholder="Managing Gallery, Labs, or Issue 03 layout"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            {reqMessage && (
              <div
                className={`border-2 border-ink p-3 text-xs font-medium ${
                  reqMessage.kind === "ok"
                    ? "bg-teal text-warm-white"
                    : "bg-red/10 text-red"
                }`}
              >
                {reqMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink bg-theme-secondary px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-theme-secondary-fg shadow-[3px_3px_0_#2A1B18] hover:bg-orange disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? "Sending Request..." : "Request Editorial Login Access"}
            </button>
          </form>
        )}

        <div className="mt-5 border-t border-rule pt-4 text-center font-mono text-[11px] text-muted">
          Public contributors do not need login—submit drafts or nominations
          directly on the Contribute page.
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-14 text-center font-mono text-xs uppercase text-muted">
          Loading editorial portal...
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
