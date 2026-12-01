import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach the Ec-ho Pulse editorial desk, request a correction, or connect with ECE-RNC.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
      <header className="space-y-4 border-b-2 border-ink pb-8">
        <SectionLabel text="Contact & Corrections" />
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Talk to the Editorial Desk
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          Questions about an edition, factual corrections, photo credit updates, or alumni
          collaborations? Drop us a note anytime.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className=" border-2 border-ink bg-paper-deep p-6 shadow-[4px_4px_0_#2A1B18] space-y-4">
            <h2 className="font-serif text-2xl text-ink">ECE-RNC Editorial Team</h2>
            <div className="space-y-3 text-sm text-ink">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-red" />
                <span>{siteConfig.contactEmail}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-red" />
                <span>{siteConfig.departmentName}, {siteConfig.institutionName}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-red" />
                <span className="text-xs leading-relaxed text-muted">
                  Spotted a factual error in a published story or PDF edition? Send the
                  story URL and correction note—we log transparent updates promptly.
                </span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
