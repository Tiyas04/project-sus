import type { Metadata } from "next";
import { getPublicLabs, getPublicPeople } from "@/lib/server/cms-repository";
import { getPublishedStories } from "@/lib/server/published-content";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { FloatingCircuit3D } from "@/components/three/FloatingCircuit3D";
import { LabResearchExplorer } from "@/components/research/LabResearchExplorer";

export const metadata: Metadata = {
  title: "Faculty Works & Lab Research",
  description:
    "Department of ECE NIT Rourkela laboratories, faculty research portfolios, and lab-specific research briefs.",
};

export default async function ResearchPage() {
  const [published, departmentLabs, peopleProfiles] = await Promise.all([
    getPublishedStories(),
    getPublicLabs(),
    getPublicPeople(),
  ]);
  // Show strictly lab-research stories only
  const labOnlyStories = published.filter((s) => s.isLabResearch === true);
  const faculty = peopleProfiles.filter((p) => p.category === "Faculty");

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
      <header className="flex flex-col items-start justify-between gap-8 border-b-2 border-ink pb-8 md:flex-row md:items-center">
        <div className="max-w-2xl space-y-4">
          <SectionLabel text="Faculty Works & ECE Laboratories" tone="orange" />
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Department Labs &amp; Faculty Research
          </h1>
          <p className="text-base leading-relaxed text-muted">
            Inspect NIT Rourkela&apos;s four active ECE laboratories, faculty research
            portfolios, instrument stacks, and dedicated lab-research dispatches.
          </p>
        </div>
        <FloatingCircuit3D label="RF · VLSI · DSP · EMBEDDED" />
      </header>

      <LabResearchExplorer
        labs={departmentLabs}
        faculty={faculty}
        labStories={labOnlyStories}
      />
    </div>
  );
}
