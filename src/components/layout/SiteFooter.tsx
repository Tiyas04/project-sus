import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getPublicIssues } from "@/lib/server/cms-repository";
import { TeamPortalLink } from "./TeamPortalLink";

export async function SiteFooter() {
  const issues = await getPublicIssues();

  return (
    <footer className="mt-20 border-t-2 border-ink bg-paper-deep text-ink">
      <div className="retro-spectrum-bar h-2 w-full border-b-2 border-ink" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identity column */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/ece-rnc-logo.svg"
                alt="ECE-RNC emblem"
                width={48}
                height={48}
                unoptimized
                className="h-12 w-12 border border-ink bg-paper"
              />
              <div>
                <p className="font-serif text-2xl text-ink">{siteConfig.siteName}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  {siteConfig.siteFullName}
                </p>
              </div>
            </div>
            <Image
              src="/brand/ec-ho-pulse-wordmark.svg"
              alt="Ec-ho Pulse newsletter wordmark"
              width={256}
              height={64}
              unoptimized
              className="h-14 w-auto border border-ink"
            />
            <p className="max-w-md text-sm leading-relaxed text-muted">
              {siteConfig.siteTagline}. Connecting ECE faculty, research labs, alumni
              chapters, and students through our departmental newsletter{" "}
              <strong className="text-ink">{siteConfig.newsletterName}</strong>.
            </p>
            <p className="border border-ink bg-warm-white p-3 font-mono text-[11px] leading-relaxed text-muted">
              {siteConfig.disclaimer}
            </p>
          </div>

          {/* Editions & Dept News */}
          <div className="space-y-4 md:col-span-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-theme-primary">
              {siteConfig.newsletterName} Editions
            </h2>
            <ul className="space-y-2 text-sm">
              {issues.length === 0 ? (
                <li className="font-mono text-xs text-muted">
                  No editions published yet.
                </li>
              ) : (
                issues.map((issue) => (
                  <li key={issue.slug}>
                    <Link
                      href={`/newsletter/${issue.slug}`}
                      className="font-medium text-ink underline-offset-4 hover:text-theme-primary hover:underline"
                    >
                      {issue.issueNumber}: {issue.title}
                    </Link>
                  </li>
                ))
              )}
              <li>
                <Link
                  href="/newsletter"
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-theme-primary hover:underline"
                >
                  Browse Full PDF Archive →
                </Link>
              </li>
            </ul>

            <div className="border-t border-rule pt-4">
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                Department Dispatch
              </h2>
              <ul className="mt-2 space-y-1.5 text-sm">
                <li>
                  <Link href="/news" className="font-medium text-ink hover:text-red hover:underline">
                    Recent Dept. News →
                  </Link>
                </li>
                <li>
                  <Link href="/achievements" className="font-medium text-ink hover:text-red hover:underline">
                    Honors &amp; Achievements →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Community & Editorial */}
          <div className="space-y-3 md:col-span-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-red">
              ECE-RNC Directory
            </h2>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {[...siteConfig.primaryNav, ...siteConfig.secondaryNav].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink/90 underline-offset-4 hover:text-red hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="border-t border-rule pt-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Relations &amp; Editorial Desk
              </p>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="text-sm font-semibold text-red hover:underline"
              >
                {siteConfig.contactEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-ink/30 pt-6 font-mono text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © 2026 {siteConfig.siteName} ({siteConfig.institutionName}) · Publishing{" "}
            {siteConfig.newsletterName}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/#about-us" className="hover:text-ink">
              About Us
            </Link>
            <Link href="/contribute" className="hover:text-ink">
              Submit Draft / Nominate
            </Link>
            <Suspense
              fallback={
                <Link href="/admin/login" className="hover:text-ink">
                  Team Login
                </Link>
              }
            >
              <TeamPortalLink
                showIcon={false}
                className="inline-flex items-center gap-1 hover:text-ink"
              />
            </Suspense>
          </div>
        </div>
      </div>
    </footer>
  );
}
