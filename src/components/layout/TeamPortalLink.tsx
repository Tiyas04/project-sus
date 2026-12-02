"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Shield } from "lucide-react";

interface TeamPortalLinkProps {
  className?: string;
  showIcon?: boolean;
}

/**
 * Checks team session softly and switches between "Team Login" (/admin/login)
 * and "Go to Portal" (/admin) when an Admin or Student Body editor is already signed in.
 */
export function TeamPortalLink({
  className = "",
  showIcon = true,
}: TeamPortalLinkProps) {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me?optional=1", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { user?: unknown | null };
        if (active) {
          setSignedIn(Boolean(data.user));
        }
      } catch {
        // Ignore network errors cleanly
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, [pathname]);

  if (signedIn) {
    return (
      <Link href="/admin" className={className}>
        {showIcon && <ArrowUpRight className="h-3 w-3" />}
        <span>Go to Portal</span>
      </Link>
    );
  }

  return (
    <Link href="/admin/login" className={className}>
      {showIcon && <Shield className="h-3 w-3" />}
      <span>Team Login</span>
    </Link>
  );
}
