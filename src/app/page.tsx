import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  Calendar,
  Download,
  FileText,
  Film,
  FlaskConical,
  Mail,
  PenSquare,
  Pin,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getPublicAchievements,
  getPublicCampusStories,
  getPublicDepartmentNews,
  getPublicEvents,
  getPublicGallery,
  getPublicIssues,
  getPublicLabs,
  getPublicLeadershipMessages,
  getPublicPeople,
} from "@/lib/server/cms-repository";
import { IssueCover3D } from "@/components/three/IssueCover3D";
import { RetroHardware3D } from "@/components/three/RetroHardware3D";
import { FloatingCircuit3D } from "@/components/three/FloatingCircuit3D";
import { SignalMarquee } from "@/components/retro/SignalMarquee";
import { TechScrambleText } from "@/components/retro/TechScrambleText";
import { TelemetryStrip } from "@/components/retro/TelemetryStrip";
import { InteractiveSignalDeck } from "@/components/retro/InteractiveSignalDeck";
import { BlueprintDraftingFrame } from "@/components/retro/BlueprintHudBar";
import { NewsletterFlipBook } from "@/components/newsletter/NewsletterFlipBook";
import { LeadershipMessages } from "@/components/editorial/LeadershipMessages";
import { WaveformDivider } from "@/components/retro/WaveformDivider";
import { RevealOnScroll } from "@/components/retro/RevealOnScroll";

export default async function HomePage() {
  const [
    issues,
    campusStories,
    peopleProfiles,
    departmentNews,
    departmentLabs,
    campusEvents,
    achievements,
    galleryItems,
    leadershipMessages,
  ] = await Promise.all([
    getPublicIssues(),
    getPublicCampusStories(),
    getPublicPeople(),
    getPublicDepartmentNews(),
    getPublicLabs(),
    getPublicEvents(),
    getPublicAchievements(),
    getPublicGallery(),
    getPublicLeadershipMessages(),
  ]);

  const currentIssue = issues[0];
  const leadCampusStory = campusStories[0];
  const moreCampusStories = campusStories.slice(1, 5);

  const facultyProfiles = peopleProfiles.filter((p) => p.category === "Faculty");
  const alumniProfiles = peopleProfiles.filter((p) => p.category === "Alumni");
  const communityProfiles = peopleProfiles.filter((p) => p.category !== "Faculty").slice(0, 4);
  const latestNews = departmentNews.slice(0, 3);

  const newsBadgeStyles: Record<string, string> = {
    "Lab Notice": "bg-teal text-warm-white",
    Research: "bg-cobalt text-warm-white",
    "Alumni & Careers": "bg-mustard text-ink",
    Department: "bg-theme-primary text-theme-primary-fg",
    Academic: "bg-olive text-warm-white",
  };

  const labBars = ["bg-teal", "bg-mustard", "bg-cobalt", "bg-plum"];
  const communityBadges: Record<string, string> = {
    Alumni: "bg-mustard text-ink",
    "ECE-RNC Member": "bg-theme-primary text-theme-primary-fg",
    Student: "bg-teal text-warm-white",
  };

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Blueprint Drafting Header + Broadsheet Masthead & Interactive Hardware */}
      <BlueprintDraftingFrame label="ECE-RNC // DEPT. RELATIONS & NEWSLETTER CELL">
        <SignalMarquee
          variant="dark"
          items={[
            "ECE-RNC · NIT ROURKELA",
            "FACULTY WORKS & RESEARCH LABS",
            "EC-HO PULSE · DEPARTMENT NEWSLETTER",
            "DEPT. NEWS & ACHIEVEMENTS",
            "ALUMNI CHAPTERS & STUDENT MEMBERS",
          ]}
        />

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
          {/* Broadsheet Masthead */}
          <div className="grid items-end gap-8 border-b-2 border-ink pb-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="border-2 border-ink bg-theme-primary px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-theme-primary-fg">
                  OFFICIAL STUDENT BODY
                </span>
                <span className="border border-ink bg-warm-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                  <TechScrambleText text="ECE · NIT ROURKELA" />
                </span>
              </div>

              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-ink sm:text-7xl">
                ECE-RNC{" "}
                <span className="block text-3xl text-theme-primary sm:inline sm:text-5xl">
                  Relations &amp; Pulse
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                The student-run relations and newsletter hub for the{" "}
                <strong className="text-ink">
                  Department of Electronics &amp; Communication Engineering
                </strong>
                —connecting department updates, faculty research labs, alumni chapters,
                student members, and{" "}
                <strong className="text-ink">{siteConfig.newsletterName}</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={
                    currentIssue
                      ? `/newsletter/${currentIssue.slug}#pdf-reader`
                      : "/newsletter"
                  }
                  className="inline-flex items-center gap-2 border-2 border-ink bg-theme-primary px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] transition hover:-translate-y-0.5 hover:bg-theme-primary-dark"
                >
                  <FileText className="h-4 w-4" />
                  Read Ec-ho Pulse PDF
                </Link>
                <Link
                  href="/news"
                  className="inline-flex items-center gap-2 border-2 border-ink bg-theme-secondary px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-theme-secondary-fg shadow-[3px_3px_0_#2A1B18] transition hover:-translate-y-0.5 hover:bg-orange"
                >
                  <Bell className="h-4 w-4" />
                  Dept. News
                </Link>
                <Link
                  href="/research"
                  className="inline-flex items-center gap-2 border-2 border-ink bg-cobalt px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-white shadow-[3px_3px_0_#2A1B18] transition hover:-translate-y-0.5 hover:bg-teal"
                >
                  <FlaskConical className="h-4 w-4" />
                  Faculty &amp; Labs
                </Link>
              </div>
            </div>

            {/* Latest Edition Stamp Card */}
            <div className="border-2 border-ink bg-warm-white p-5 shadow-[5px_5px_0_#2A1B18] lg:col-span-4">
              {currentIssue ? (
                <>
                  <div className="flex items-center justify-between border-b border-rule pb-2 font-mono text-[10px] font-bold uppercase text-theme-primary">
                    <span>LATEST NEWSLETTER EDITION</span>
                    <span>{currentIssue.publishedDate}</span>
                  </div>
                  <p className="mt-2.5 font-serif text-2xl text-ink">{currentIssue.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {siteConfig.newsletterName} {currentIssue.issueNumber} ·{" "}
                    {currentIssue.pageCount} pages · Digital Newsletter PDF
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 font-mono text-xs">
                    <Link
                      href={`/newsletter/${currentIssue.slug}`}
                      className="font-bold uppercase text-theme-primary hover:underline"
                    >
                      Open Spread →
                    </Link>
                    <a
                      href={currentIssue.pdfUrl}
                      download
                      className="inline-flex items-center gap-1 border border-ink bg-paper px-2.5 py-1 text-ink hover:bg-orange"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-bold uppercase text-theme-primary">
                    EC-HO PULSE ARCHIVE
                  </p>
                  <p className="font-serif text-xl text-ink">
                    No newsletter editions published yet
                  </p>
                  <Link
                    href="/admin"
                    className="inline-block font-mono text-xs font-bold uppercase text-theme-primary underline"
                  >
                    Upload Issue in Studio →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Signal Bench + 3D Cover + 3D Oscilloscope Hardware */}
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <InteractiveSignalDeck />
              <TelemetryStrip
                facultyCount={facultyProfiles.length}
                labsCount={departmentLabs.length}
                alumniCount={alumniProfiles.length}
                issuesCount={issues.length}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-2 lg:items-start">
              {currentIssue && (
                <IssueCover3D
                  issueNumber={currentIssue.issueNumber}
                  title={currentIssue.title}
                  seasonLabel={currentIssue.seasonLabel}
                  coverImage={currentIssue.coverImage}
                  href={`/newsletter/${currentIssue.slug}`}
                  pageCount={currentIssue.pageCount}
                />
              )}
              <RetroHardware3D />
            </div>
          </div>
        </div>
      </BlueprintDraftingFrame>

      {/* 2. About Us Section (On Homepage Only — No Separate Page) */}
      <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6">
        <section
          id="about-us"
          aria-label="About ECE-RNC"
          className="scroll-mt-28 grid border-2 border-ink bg-warm-white shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between space-y-5 border-b-2 border-ink bg-paper p-6 sm:p-8 lg:col-span-5 lg:border-r-2 lg:border-b-0">
            <div className="space-y-4">
              <span className="inline-block border border-ink bg-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-orange">
                ABOUT US // ECE-RNC
              </span>
              <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
                Relations, Research Chronicles &amp; Campus Voice
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                <strong className="text-ink">ECE-RNC</strong> is the student-run Relations
                and Newsletter Cell of the Department of Electronics &amp; Communication
                Engineering at NIT Rourkela. We document faculty research, connect batches
                with alumni mentors, and publish{" "}
                <strong className="text-ink">Ec-ho Pulse</strong>.
              </p>
            </div>

            <div className="border-t border-rule pt-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-theme-primary">
                Public Verification Workflow
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold uppercase">
                <span className="border border-ink bg-cobalt px-2 py-0.5 text-warm-white">
                  Direct Submit
                </span>
                <span className="text-ink">&rarr;</span>
                <span className="border border-ink bg-mustard px-2 py-0.5 text-ink">
                  Unverified Queue
                </span>
                <span className="text-ink">&rarr;</span>
                <span className="border border-ink bg-teal px-2 py-0.5 text-warm-white">
                  Editorial Review
                </span>
                <span className="text-ink">&rarr;</span>
                <span className="border border-ink bg-theme-primary px-2 py-0.5 text-theme-primary-fg">
                  Published
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-ink/25 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-7">
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-cobalt">
                  01 // RELATIONS CELL
                </p>
                <h3 className="font-serif text-2xl text-ink">
                  Bridging Students, Faculty &amp; Alumni
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  From alumni portfolio clinics and faculty lab showcases to fresher
                  open-bench nights, ECE-RNC keeps departmental knowledge flowing across
                  generations—complementing formal college notices without replacing them.
                </p>
              </div>
              <Link
                href="/people"
                className="mt-5 font-mono text-xs font-bold uppercase text-cobalt hover:underline"
              >
                Meet Members &amp; Alumni →
              </Link>
            </div>

            <div className="flex flex-col justify-between border-t border-ink/25 p-6 sm:border-t-0 sm:p-8">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-teal">
                  02 // EC-HO PULSE NEWSLETTER
                </p>
                <h3 className="font-serif text-2xl text-ink">
                  Ec-ho Pulse Editorial Newsletter
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  Not a dry bulletin—each edition pairs cover stories, lab explainers,
                  humor, and artwork into a complete downloadable &amp; browser-readable
                  newsletter PDF.
                </p>
              </div>
              <Link
                href="/newsletter"
                className="mt-5 font-mono text-xs font-bold uppercase text-teal hover:underline"
              >
                Open PDF Archive →
              </Link>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* 3. HOD's Message + Faculty Advisor + Alumni & Editorial Dispatch */}
      <RevealOnScroll>
        <LeadershipMessages messages={leadershipMessages} />
      </RevealOnScroll>

      <WaveformDivider label="DEPT DISPATCH // RECENT ECE NEWS" />

      {/* 4. Recent Department News Brief */}
      <RevealOnScroll className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-theme-primary">
              DEPARTMENT WIRE // RECENT NEWS
            </p>
            <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
              Latest from the ECE Department
            </h2>
          </div>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-warm-white px-4 py-2 font-mono text-xs font-bold uppercase text-ink shadow-[2px_2px_0_#2A1B18] hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            All Department News <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {latestNews.length === 0 ? (
          <div className="border-2 border-dashed border-ink bg-warm-white p-8 text-center">
            <p className="font-mono text-xs uppercase text-muted">
              No department news published in Supabase yet.
            </p>
          </div>
        ) : (
          <div className="grid border-2 border-ink bg-ink gap-[2px] md:grid-cols-3">
            {latestNews.map((news) => (
              <article
                key={news.id}
                className="flex flex-col justify-between bg-warm-white p-6 transition hover:bg-paper"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase">
                    <span
                      className={`border border-ink px-2 py-0.5 ${
                        newsBadgeStyles[news.category] ?? "bg-mustard text-ink"
                      }`}
                    >
                      {news.category}
                    </span>
                    <span className="text-muted">{news.date}</span>
                  </div>
                  <h3 className="font-serif text-xl leading-snug text-ink">
                    <Link href={`/news/${news.slug}`} className="hover:text-theme-primary">
                      {news.title}
                    </Link>
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">{news.summary}</p>
                </div>
                <div className="mt-5 border-t border-rule pt-3 font-mono text-xs">
                  <Link
                    href={`/news/${news.slug}`}
                    className="inline-flex items-center gap-1 border border-ink bg-theme-primary px-3 py-1.5 font-bold uppercase text-theme-primary-fg hover:bg-theme-primary-dark"
                  >
                    Read Full Article{" "}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </RevealOnScroll>

      {/* 5. Interactive 3D Page-Flipper Spread for Ec-ho Pulse */}
      {currentIssue && (
        <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6">
          <NewsletterFlipBook issue={currentIssue} />
        </RevealOnScroll>
      )}

      {/* 6. Asymmetric Broadsheet Campus & Department Stories Spread (Decoupled from Issues) */}
      {(leadCampusStory || moreCampusStories.length > 0) && (
        <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid border-2 border-ink bg-warm-white shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12">
          {leadCampusStory && (
            <article className="border-b-2 border-ink p-6 sm:p-8 lg:col-span-7 lg:border-r-2 lg:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3 font-mono text-[11px] uppercase">
                <span className="bg-theme-primary px-2 py-0.5 font-bold text-theme-primary-fg">
                  CAMPUS CHRONICLE · {leadCampusStory.category}
                </span>
                <span className="text-muted">
                  {leadCampusStory.publishedDate} · {leadCampusStory.readingTime}
                </span>
              </div>

              <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
                <Link href={`/campus/${leadCampusStory.slug}`} className="hover:text-theme-primary">
                  {leadCampusStory.title}
                </Link>
              </h2>
              <p className="mt-2 text-base text-muted">{leadCampusStory.dek}</p>

              <div className="my-5 overflow-hidden border-2 border-ink bg-paper-deep">
                <Image
                  src={leadCampusStory.heroImage}
                  alt={leadCampusStory.heroAlt}
                  width={800}
                  height={500}
                  unoptimized
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <p className="drop-cap text-sm leading-relaxed text-ink sm:columns-2 sm:gap-6">
                {leadCampusStory.body[0]}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-rule pt-4 font-mono text-xs">
                <span className="text-muted">By {leadCampusStory.authorName}</span>
                <Link
                  href={`/campus/${leadCampusStory.slug}`}
                  className="inline-flex items-center gap-1 border border-ink bg-theme-primary px-3 py-1.5 font-bold uppercase text-theme-primary-fg hover:bg-theme-primary-dark"
                >
                  Read Full Story <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          )}

          <div className="flex flex-col justify-between bg-paper p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="border-b-2 border-ink pb-3 font-mono text-xs font-bold uppercase tracking-widest text-theme-primary">
                CAMPUS LIFE &amp; DEPARTMENT STORIES
              </p>

              <ol className="divide-y divide-rule">
                {moreCampusStories.map((story, idx) => (
                  <li key={story.slug} className="py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-muted">
                        <span className="text-cobalt">
                          {String(idx + 1).padStart(2, "0")} {"//"} {story.category}
                        </span>
                        <span>{story.readingTime}</span>
                      </div>
                      <h3 className="font-serif text-xl leading-snug text-ink">
                        <Link
                          href={`/campus/${story.slug}`}
                          className="hover:text-theme-primary"
                        >
                          {story.title}
                        </Link>
                      </h3>
                      <p className="text-xs leading-relaxed text-muted">{story.dek}</p>
                      <Link
                        href={`/campus/${story.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-theme-primary hover:underline"
                      >
                        Read Full Story <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 border-t-2 border-ink pt-4">
              <Link
                href="/campus"
                className="inline-flex w-full items-center justify-between bg-ink px-4 py-3 font-mono text-xs font-bold uppercase text-theme-secondary transition hover:bg-theme-primary hover:text-theme-primary-fg"
              >
                <span>Open Campus Life Hub</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        </RevealOnScroll>
      )}

      {/* 7. Faculty Works & Research Labs Brief */}
      <section className="border-y-2 border-ink bg-paper-deep py-14">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-theme-primary">
                RESEARCH &amp; LABS // NIT ROURKELA
              </p>
              <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
                Faculty Works &amp; Active Laboratories
              </h2>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-theme-primary hover:underline"
            >
              Open Lab Explorer <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid border-2 border-ink bg-ink gap-[2px] md:grid-cols-2">
            {departmentLabs.map((lab, idx) => (
              <div key={lab.id} className="bg-warm-white">
                <div className={`h-1.5 w-full border-b border-ink ${labBars[idx % labBars.length]}`} />
                <div className="p-6">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-bold text-cobalt">{lab.code}</span>
                    <span className="text-muted">{lab.leadFaculty}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-ink">{lab.name}</h3>
                  <p className="mt-2 text-sm text-muted">{lab.summary}</p>
                  <p className="mt-3 border-l-2 border-teal pl-3 font-mono text-xs text-ink">
                    {lab.recentWork}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {facultyProfiles.map((fac) => (
              <div
                key={fac.id}
                className="border-2 border-ink bg-warm-white p-5 shadow-[4px_4px_0_#2A1B18]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink font-mono text-xs font-bold text-warm-white"
                    style={{ backgroundColor: fac.avatarColor }}
                  >
                    {fac.initials}
                  </div>
                  <div>
                    <p className="font-serif text-xl text-ink">{fac.name}</p>
                    <p className="font-mono text-[10px] uppercase text-cobalt">{fac.role}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted">{fac.bio}</p>
                {fac.works?.[0] && (
                  <p className="mt-3 border-t border-rule pt-2.5 font-mono text-[11px] text-ink">
                    Work: {fac.works[0]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Campus Life, Events & Achievements 3-Column Digest */}
      <RevealOnScroll className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <div className="border-b-2 border-ink pb-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-theme-primary">
            CAMPUS PULSE // CORKBOARD, CALENDAR &amp; HONORS
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
            Around Campus, Events &amp; Small Wins
          </h2>
        </div>

        <div className="grid border-2 border-ink bg-ink gap-[2px] lg:grid-cols-3">
          {/* Campus Corkboard Brief */}
          <div className="flex flex-col justify-between border-t-4 border-teal bg-warm-white p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink">
                  <Pin className="h-4 w-4 text-teal" />
                  Campus Corkboard
                </span>
                <span className="border border-ink bg-teal px-2 py-0.5 font-mono text-[10px] font-bold text-warm-white">
                  ECE BLOCK
                </span>
              </div>
              <h3 className="font-serif text-2xl text-ink">
                Midnight Soldering, Chai Runs &amp; Whiteboard Haikus
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Browse pinned clippings, Floor-02 analog lab logs, and alumni postcards on
                the interactive ECE Block Blueprint Map.
              </p>
            </div>
            <Link
              href="/campus"
              className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-teal hover:underline"
            >
              Open Campus Corkboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Events Brief */}
          <div className="flex flex-col justify-between border-t-4 border-mustard bg-warm-white p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink">
                  <Calendar className="h-4 w-4 text-orange" />
                  Events &amp; Jams
                </span>
                <span className="border border-ink bg-mustard px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                  CALENDAR
                </span>
              </div>
              <ul className="divide-y divide-rule">
                {campusEvents.slice(0, 2).map((ev) => (
                  <li key={ev.id} className="py-2.5">
                    <p className="font-mono text-[10px] font-bold uppercase text-orange">
                      {ev.status} · {ev.date}
                    </p>
                    <p className="font-serif text-lg text-ink">{ev.title}</p>
                    <p className="text-xs text-muted">{ev.location}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/events"
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-orange hover:underline"
            >
              View All Events <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Achievements Brief */}
          <div className="flex flex-col justify-between border-t-4 border-cobalt bg-warm-white p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink">
                  <Award className="h-4 w-4 text-cobalt" />
                  Achievements
                </span>
                <span className="border border-ink bg-cobalt px-2 py-0.5 font-mono text-[10px] font-bold text-warm-white">
                  SMALL WINS
                </span>
              </div>
              <ul className="divide-y divide-rule">
                {achievements.slice(0, 2).map((ach) => (
                  <li key={ach.id} className="py-2.5">
                    <p className="font-mono text-[10px] font-bold uppercase text-cobalt">
                      {ach.tag} · {ach.date}
                    </p>
                    <p className="font-serif text-lg text-ink">{ach.title}</p>
                    <p className="text-xs text-muted">{ach.recipient}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/achievements"
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-cobalt hover:underline"
            >
              See All Achievements <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </RevealOnScroll>

      {/* 9. People, Alumni & ECE-RNC Members Brief (No Read Full Feature button) */}
      <RevealOnScroll className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-theme-primary">
              RELATIONS DIRECTORY
            </p>
            <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
              Alumni, Student Voices &amp; ECE-RNC Members
            </h2>
          </div>
          <Link
            href="/people"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-theme-primary hover:underline"
          >
            Full Directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid border-2 border-ink bg-ink gap-[2px] sm:grid-cols-2 lg:grid-cols-4">
          {communityProfiles.map((person) => (
            <div key={person.id} className="flex flex-col justify-between bg-warm-white p-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink font-mono text-sm font-bold text-warm-white"
                    style={{ backgroundColor: person.avatarColor }}
                  >
                    {person.initials}
                  </div>
                  <div>
                    <p className="font-serif text-lg leading-tight text-ink">
                      {person.name}
                    </p>
                    <span
                      className={`mt-1 inline-block border border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                        communityBadges[person.category] ?? "bg-paper text-ink"
                      }`}
                    >
                      {person.category}
                    </span>
                  </div>
                </div>
                <p className="text-xs font-medium text-muted">{person.role}</p>
                <p className="border-l-2 border-orange pl-3 text-sm italic leading-relaxed text-ink">
                  &ldquo;{person.quote}&rdquo;
                </p>
              </div>
              <p className="mt-4 border-t border-rule pt-2.5 font-mono text-[10px] uppercase text-muted">
                {person.batchOrLab}
              </p>
            </div>
          ))}
        </div>
      </RevealOnScroll>

      {/* 10. 35mm Film Strip Visual Preview + 3D Node */}
      <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="border-2 border-ink bg-[#1A110F] text-paper shadow-[8px_8px_0_#1E6F68]">
          <div className="retro-spectrum-bar h-2 w-full border-b-2 border-ink" aria-hidden="true" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-6 border-b border-muted/35 pb-6 md:flex-row md:items-center">
              <div className="max-w-xl space-y-3">
                <span className="inline-flex items-center gap-1.5 border border-ink bg-mustard px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
                  <Film className="h-3.5 w-3.5" />
                  35mm Darkroom Roll #02
                </span>
              <h2 className="font-serif text-3xl text-paper sm:text-4xl">
                Contact Sheets &amp; Polaroid Desk
              </h2>
              <p className="text-sm leading-relaxed text-paper-deep">
                Inspect lab frames, dawn walks across the ECE arches, and batch Polaroids
                inside our interactive film strip &amp; slide projector gallery.
              </p>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 border border-paper bg-orange px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-paper"
              >
                Open Contact Sheet <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <FloatingCircuit3D label="ECE-RNC · 3D SIGNAL" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryItems.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                className="group border border-paper-deep/30 bg-ink p-2 transition hover:border-orange"
              >
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-orange">
                  <span>{item.frameCode}</span>
                  <span className="text-paper-deep/65">{item.category}</span>
                </div>
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={800}
                  height={600}
                  unoptimized
                  className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <p className="mt-2 font-serif text-base text-paper">{item.title}</p>
              </Link>
            ))}
          </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* 11. Contribute Draft & Contact Us Brief */}
      <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid border-2 border-ink bg-warm-white shadow-[6px_6px_0_#2A1B18] lg:grid-cols-12">
          <div className="halftone-bg space-y-4 border-b-2 border-ink p-8 lg:col-span-7 lg:border-r-2 lg:border-b-0">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-theme-primary">
              CONTRIBUTE // NO LOGIN REQUIRED
            </p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Nominate an Achievement or Submit a Draft
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              Students, faculty, and alumni can directly submit{" "}
              <strong className="text-ink">Achievement Nominations</strong>,{" "}
              <strong className="text-ink">Campus Life Stories</strong>,{" "}
              <strong className="text-ink">Department News</strong>, or{" "}
              <strong className="text-ink">Reports</strong> without signing in. Every entry
              enters the <strong className="text-ink">Unverified Queue</strong> until
              verified by Admin or Student Body editors.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/contribute"
                className="inline-flex items-center gap-2 border-2 border-ink bg-theme-primary px-5 py-3 font-mono text-xs font-bold uppercase text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] hover:bg-theme-primary-dark"
              >
                <PenSquare className="h-4 w-4" />
                Submit Draft or Nomination
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center border-2 border-ink bg-paper px-4 py-3 font-mono text-xs font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
              >
                Editorial Verification Queue
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-paper p-8 lg:col-span-5">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-cobalt">
                <Mail className="h-3.5 w-3.5" />
                CONTACT &amp; EDITORIAL DESK
              </p>
              <h3 className="font-serif text-2xl text-ink">
                Reach ECE-RNC or Request a Correction
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Alumni collaborations, factual updates, photo credit questions, or lab
                feature requests—our editorial desk answers promptly.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
              <span className="font-mono text-xs text-ink">{siteConfig.contactEmail}</span>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 border-2 border-ink bg-orange px-4 py-2 font-mono text-xs font-bold uppercase text-ink hover:bg-warm-white"
              >
                Contact Us <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
}
