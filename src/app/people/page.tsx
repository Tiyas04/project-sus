import type { Metadata } from "next";
import { getPublicPeople } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { PeopleDirectory } from "@/components/people/PeopleDirectory";
import { SignalMarquee } from "@/components/retro/SignalMarquee";

export const metadata: Metadata = {
  title: "Faculty, Alumni, Students & ECE-RNC Members",
  description:
    "Explore ECE NIT Rourkela faculty and their research works, alumni chapters, student contributors, and ECE-RNC members.",
};

export default async function PeoplePage() {
  const peopleProfiles = await getPublicPeople();

  return (
    <div className="space-y-10 pb-12">
      <SignalMarquee
        variant="tape"
        items={[
          "FACULTY & RESEARCH WORKS",
          "ALUMNI CHAPTERS",
          "ECE-RNC EDITORIAL & RELATIONS MEMBERS",
          "STUDENT CONTRIBUTORS",
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-4">
        <header className="space-y-4 border-b-2 border-ink pb-8">
          <SectionLabel text="ECE-RNC Community Directory" />
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Faculty, Alumni, Students &amp; ECE-RNC Members
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            Meet the faculty mentors shaping research labs, alumni working across silicon
            and RF industries, student contributors, and the ECE-RNC team behind Ec-ho Pulse.
          </p>
        </header>

        <PeopleDirectory profiles={peopleProfiles} />
      </div>
    </div>
  );
}
