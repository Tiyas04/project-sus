import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, FileText } from "lucide-react";
import { getPublicIssueBySlug } from "@/lib/server/cms-repository";
import {
  getPublishedStoriesByIssue,
  getPublishedStoryBySlug,
} from "@/lib/server/published-content";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { PullQuote } from "@/components/editorial/PullQuote";
import { StoryCard } from "@/components/editorial/StoryCard";

export async function generateMetadata({
  params,
}: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublishedStoryBySlug(slug);
  if (!story) return { title: "Story Not Found" };
  return {
    title: story.title,
    description: story.dek,
  };
}

async function StoryArticleContent({
  params,
}: Pick<PageProps<"/stories/[slug]">, "params">) {
  const { slug } = await params;
  const story = await getPublishedStoryBySlug(slug);
  if (!story) notFound();

  const issue = await getPublicIssueBySlug(story.issueSlug);
  const issueStories = (await getPublishedStoriesByIssue(story.issueSlug)).filter(
    (s) => s.slug !== story.slug,
  );
  const related = issueStories.slice(0, 2);

  return (
    <article className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={issue ? `/newsletter/${issue.slug}` : "/newsletter"}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-red hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {issue ? `Back to ${issue.issueNumber}` : "Ec-ho Pulse Archive"}
        </Link>
        {issue && (
          <Link
            href={`/newsletter/${issue.slug}#pdf-reader`}
            className="inline-flex items-center gap-1.5 border border-ink bg-warm-white px-3 py-1 font-mono text-[11px] font-semibold text-ink hover:bg-orange/20"
          >
            <FileText className="h-3.5 w-3.5 text-red" />
            View {issue.issueNumber} PDF
          </Link>
        )}
      </div>

      <header className="space-y-5 border-b-2 border-ink pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel text={story.section} href={`/topics/${story.topicSlug}`} />
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
            <Clock className="h-3.5 w-3.5" />
            {story.readingTime}
          </span>
          <span className="font-mono text-xs text-muted">{story.publishedDate}</span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
          {story.title}
        </h1>
        <p className="text-lg leading-relaxed text-muted sm:text-xl">{story.dek}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <p className="font-serif text-lg text-ink">{story.authorName}</p>
            <p className="font-mono text-xs text-muted">{story.authorRole}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {story.tags.map((tag) => (
              <span
                key={tag}
                className=" border border-rule bg-paper-deep px-2.5 py-0.5 font-mono text-[11px] text-ink"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </header>

      <figure className="overflow-hidden border-2 border-ink bg-warm-white shadow-[5px_5px_0_#2A1B18]">
        <Image
          src={story.heroImage}
          alt={story.heroAlt}
          width={800}
          height={500}
          unoptimized
          className="aspect-[16/9] w-full object-cover"
        />
        <figcaption className="border-t border-rule bg-paper px-4 py-2.5 font-mono text-xs text-muted">
          {story.heroAlt} — <span className="font-semibold text-ink">{story.heroCredit}</span>
        </figcaption>
      </figure>

      <div className="space-y-6 border border-rule bg-warm-white p-6 sm:p-10">
        {story.body.map((paragraph, index) => (
          <div key={index}>
            <p
              className={`text-base leading-[1.85] text-ink sm:text-lg ${
                index === 0 ? "drop-cap" : ""
              }`}
            >
              {paragraph}
            </p>
            {index === 1 && story.pullQuote && (
              <PullQuote quote={story.pullQuote} attribution={story.authorName} />
            )}
          </div>
        ))}
        {story.body.length <= 1 && story.pullQuote && (
          <PullQuote quote={story.pullQuote} attribution={story.authorName} />
        )}
      </div>

      {related.length > 0 && (
        <section className="space-y-5 border-t-2 border-ink pt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink sm:text-3xl">
              More from {issue?.issueNumber ?? "Ec-ho Pulse"}
            </h2>
            <Link
              href={issue ? `/newsletter/${issue.slug}` : "/newsletter"}
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-red hover:underline"
            >
              Full Issue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {related.map((item) => (
              <StoryCard key={item.slug} story={item} variant="compact" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function StoryPage(props: PageProps<"/stories/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 font-mono text-xs text-muted">
          Loading article...
        </div>
      }
    >
      <StoryArticleContent params={props.params} />
    </Suspense>
  );
}
