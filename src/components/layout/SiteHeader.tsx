"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, FileText, PenSquare, Shield } from "lucide-react";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";
import { siteConfig } from "@/config/site";
import { RetroThemeSwitcher } from "./RetroThemeSwitcher";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      {/* Retro 5-band spectrum stripe */}
      <div className="retro-spectrum-bar h-1.5 w-full border-b border-ink" aria-hidden="true" />
      {/* Top retro ticker bar + Live Theme Switcher */}
      <div className="border-b border-ink bg-ink px-4 py-1.5 text-paper sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-wider">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 bg-mustard" />
            <span>
              {siteConfig.siteName} · {siteConfig.institutionName}
            </span>
            <span className="hidden text-rule sm:inline">•</span>
            <span className="hidden text-paper-deep lg:inline">
              Dept. Relations &amp; Newsletter Cell
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <RetroThemeSwitcher />
            <span className="hidden text-muted sm:inline">|</span>
            <Link
              href="/newsletter"
              className="hidden items-center gap-1 text-mustard transition hover:text-paper sm:inline-flex"
            >
              <FileText className="h-3 w-3" />
              <span>{siteConfig.newsletterName}</span>
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 text-paper-deep transition hover:text-mustard"
            >
              <Shield className="h-3 w-3" />
              <span>Team Login</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Masthead Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/brand/ece-rnc-logo.svg"
            alt="ECE-RNC emblem"
            width={42}
            height={42}
            unoptimized
            className="h-10 w-10 shrink-0 border border-ink bg-paper transition-transform duration-200 group-hover:-rotate-3"
          />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-2xl leading-none tracking-tight text-ink sm:text-[26px]">
                {siteConfig.siteName}
              </span>
              <span className="border border-ink bg-theme-secondary px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-theme-secondary-fg">
                NITR
              </span>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
              Relations &amp; {siteConfig.newsletterName}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 xl:flex">
          {siteConfig.primaryNav.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap border px-2.5 py-1.5 text-[13px] font-medium transition ${
                  active
                    ? "border-ink text-theme-primary-fg shadow-[2px_2px_0_#2A1B18]"
                    : "border-transparent text-ink hover:border-ink hover:bg-paper-deep"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-theme-primary"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/contribute"
            className="ml-2 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-2 border-ink bg-theme-secondary px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-secondary-fg shadow-[2px_2px_0_#2A1B18] transition hover:-translate-y-0.5 hover:bg-theme-primary hover:text-theme-primary-fg"
          >
            <PenSquare className="h-3.5 w-3.5" />
            Submit / Nominate
          </Link>
        </nav>

        {/* Mobile & Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 border-2 border-ink bg-warm-white px-3 py-1.5 font-mono text-xs font-bold uppercase text-ink shadow-[2px_2px_0_#2A1B18] xl:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: EASE_RETRO }}
            className="overflow-hidden border-t-2 border-ink bg-warm-white px-4 py-4 xl:hidden"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 sm:grid-cols-3">
              {[...siteConfig.primaryNav, ...siteConfig.secondaryNav].map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`border px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "border-ink bg-theme-primary text-theme-primary-fg"
                        : "border-rule bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
