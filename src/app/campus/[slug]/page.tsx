import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { getPublicCampusStories, getPublicCampusStoryBySlug } from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { PullQuote } from "@/components/editorial/PullQuote";

export async function generateMetadata({
  params,
}: PageProps<"/campus/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublicCampusStoryBySlug(slug);
  if (!story) return { title: "Campus Story Not Found" };
  return {
    title: story.title,
    description: story.dek,
  };
}

async function CampusStoryContent({
  params,
}: Pick<PageProps<"/campus/[slug]">, "params">) {
  const { slug } = await params;
  const story = await getPublicCampusStoryBySlug(slug);
  if (!story) notFound();

  const allCampus = await getPublicCampusStories();
  const moreCampus = allCampus.filter((s) => s.slug !== story.slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6">
      <div>
        <Link
          href="/campus"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-teal hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Campus Life
        </Link>
      </div>

      <header className="space-y-5 border-b-2 border-ink pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel text={story.category} tone="teal" />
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
                className="border border-rule bg-paper-deep px-2.5 py-0.5 font-mono text-[11px] text-ink"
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

      <div className="space-y-6 border-2 border-ink bg-warm-white p-6 shadow-[5px_5px_0_#2A1B18] sm:p-10">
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

      {moreCampus.length > 0 && (
        <section className="space-y-5 border-t-2 border-ink pt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink sm:text-3xl">
              More Campus Life Stories
            </h2>
            <Link
              href="/campus"
              className="font-mono text-xs font-bold uppercase text-teal hover:underline"
            >
              All Campus Stories →
            </Link>
          </div>
          <div className="grid border-2 border-ink bg-ink gap-[2px] md:grid-cols-3">
            {moreCampus.map((item) => (
              <div key={item.slug} className="flex flex-col justify-between bg-warm-white p-5">
                <div className="space-y-2">
                  <span className="font-mono text-[10px] font-bold uppercase text-teal">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-lg leading-snug text-ink">
                    {item.title}
                  </h3>
                </div>
                <Link
                  href={`/campus/${item.slug}`}
                  className="mt-4 inline-block font-mono text-xs font-bold uppercase text-teal hover:underline"
                >
                  Read Full Story →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function CampusStoryPage(props: PageProps<"/campus/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 font-mono text-xs text-muted">
          Loading campus story...
        </div>
      }
    >
      <CampusStoryContent params={props.params} />
    </Suspense>
  );
}
