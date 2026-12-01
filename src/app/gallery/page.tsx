import type { Metadata } from "next";
import { getPublicGallery } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { GalleryLightboxGrid } from "@/components/gallery/GalleryLightboxGrid";
import { SignalMarquee } from "@/components/retro/SignalMarquee";

export const metadata: Metadata = {
  title: "Gallery · 35mm Contact Sheet & Polaroids",
  description:
    "Explore ECE-RNC photo essays as a 35mm darkroom contact sheet or taped Polaroid desk with slide projector view.",
};

export default async function GalleryPage() {
  const galleryItems = await getPublicGallery();

  return (
    <div className="space-y-8 pb-12">
      <SignalMarquee
        variant="dark"
        items={[
          "ECE-RNC DARKROOM & ARCHIVE",
          "35MM CONTACT SHEET ROLL #02",
          "TAPED POLAROID DESK",
          "USE ARROW KEYS IN SLIDE PROJECTOR",
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-4">
        <header className="space-y-3 border-b-2 border-ink pb-7">
          <SectionLabel text="Visual Archive · Film & Polaroids" tone="orange" />
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Darkroom Contact Sheet &amp; Campus Frames
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            Switch between the <strong>35mm Contact Sheet</strong> and{" "}
            <strong>Polaroid Desk</strong> views below. Click any frame to launch the
            slide projector with keyboard navigation.
          </p>
        </header>

        <GalleryLightboxGrid items={galleryItems} />
      </div>
    </div>
  );
}
