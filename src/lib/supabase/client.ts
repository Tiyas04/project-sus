"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

/**
 * Returns a cookie-backed Supabase browser client via @supabase/ssr so PKCE
 * code verifiers persist cleanly across OAuth redirects and SSR routes.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || url.includes("your-project-ref")) {
    return null;
  }
  if (browserClient) return browserClient;

  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
