import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTopicBySlug, NEWSLETTER_TOPICS } from "@/config/sections";
import { getPublishedStoriesByTopic } from "@/lib/server/published-content";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { StoryCard } from "@/components/editorial/StoryCard";

export function generateStaticParams() {
  return NEWSLETTER_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) return { title: "Topic Not Found" };
  return {
    title: topic.name,
    description: topic.description,
  };
}

async function TopicArchiveContent({
  params,
}: Pick<PageProps<"/topics/[slug]">, "params">) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) notFound();

  const matchingStories = await getPublishedStoriesByTopic(topic.slug);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-red hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to ECE-RNC Home
        </Link>
      </div>

      <header className="space-y-4 border-b-2 border-ink pb-8">
        <SectionLabel text="Newsletter Column" />
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">{topic.name}</h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          {topic.description}
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          {NEWSLETTER_TOPICS.map((t) => (
            <Link
              key={t.slug}
              href={`/topics/${t.slug}`}
              className={` border px-3 py-1 font-mono text-xs transition ${
                t.slug === topic.slug
                  ? "border-ink bg-red font-bold text-warm-white"
                  : "border-rule bg-warm-white text-ink hover:border-ink"
              }`}
            >
              {t.name}
            </Link>
          ))}
        </div>
      </header>

      {matchingStories.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {matchingStories.map((story) => (
            <StoryCard key={story.slug} story={story} />
          ))}
        </div>
      ) : (
        <div className=" border-2 border-dashed border-rule bg-warm-white p-10 text-center">
          <p className="font-serif text-2xl text-ink">
            Stories for &ldquo;{topic.name}&rdquo; are brewing for Issue 03!
          </p>
          <p className="mt-2 text-sm text-muted">
            Sign in to submit the first draft in this section.
          </p>
          <Link
            href="/contribute"
            className="mt-4 inline-block border-2 border-ink bg-orange px-4 py-2 font-mono text-xs font-bold uppercase text-ink"
          >
            Write a Draft
          </Link>
        </div>
      )}
    </div>
  );
}

export default function TopicArchivePage(props: PageProps<"/topics/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 font-mono text-xs text-muted">
          Loading column stories...
        </div>
      }
    >
      <TopicArchiveContent params={props.params} />
    </Suspense>
  );
}
