"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [statusText, setStatusText] = useState(
    "Completing Google sign-in & checking Admin approval...",
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function completeOAuth() {
      const oauthError =
        searchParams.get("error_description") || searchParams.get("error");
      if (oauthError) {
        router.replace(
          `/admin/login?status=err&message=${encodeURIComponent(oauthError)}`,
        );
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (active) {
          setErrorText(
            "Supabase browser credentials (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured.",
          );
        }
        return;
      }

      const code = searchParams.get("code");
      if (code) {
        const { error: exchErr } = await supabase.auth.exchangeCodeForSession(code);
        if (exchErr) {
          router.replace(
            `/admin/login?status=err&message=${encodeURIComponent(exchErr.message)}`,
          );
          return;
        }
      }

      const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (sessErr || !accessToken) {
        router.replace(
          `/admin/login?status=err&message=${encodeURIComponent(
            sessErr?.message || "Google sign-in session could not be verified.",
          )}`,
        );
        return;
      }

      if (active) {
        setStatusText("Syncing with ECE-RNC JWT & Admin approval registry...");
      }

      const res = await fetch("/api/auth/google/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supabaseAccessToken: accessToken }),
      });
      const json = (await res.json()) as {
        user?: unknown;
        code?: string;
        error?: string;
      };

      // Clear temporary Supabase client auth session; app uses HTTP-only JWT cookies
      await supabase.auth.signOut().catch(() => {});

      if (!res.ok || !json.user) {
        const statusParam =
          json.code === "PENDING_APPROVAL" ? "pending" : "err";
        router.replace(
          `/admin/login?status=${statusParam}&message=${encodeURIComponent(
            json.error || "Google sign-in requires Admin approval.",
          )}`,
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    }

    completeOAuth();
    return () => {
      active = false;
    };
  }, [router, searchParams]);

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="border-2 border-ink bg-warm-white p-8 text-center shadow-[6px_6px_0_#2A1B18]">
        {errorText ? (
          <div className="space-y-4">
            <p className="font-mono text-xs font-bold uppercase text-red">
              Google Sign-In Error
            </p>
            <p className="text-sm text-ink">{errorText}</p>
            <Link
              href="/admin/login"
              className="inline-block border-2 border-ink bg-theme-primary px-4 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-theme-primary" />
            <p className="font-mono text-xs font-bold uppercase text-ink">
              {statusText}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20 text-center font-mono text-xs uppercase text-muted">
          Verifying Google login...
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
