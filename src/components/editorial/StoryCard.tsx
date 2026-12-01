import Image from "next/image";
import Link from "next/link";
import { Clock, ArrowUpRight } from "lucide-react";
import type { Story } from "@/types/editorial";
import { SectionLabel } from "./SectionLabel";

interface StoryCardProps {
  story: Story;
  variant?: "default" | "compact" | "feature";
}

export function StoryCard({ story, variant = "default" }: StoryCardProps) {
  if (variant === "compact") {
    return (
      <article className="group flex flex-col justify-between border border-rule bg-warm-white p-4 transition hover:border-ink hover:shadow-[3px_3px_0_#2A1B18]">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <SectionLabel
              text={story.section}
              href={`/topics/${story.topicSlug}`}
              tone="orange"
            />
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
              <Clock className="h-3 w-3" />
              {story.readingTime}
            </span>
          </div>
          <h3 className="font-serif text-xl leading-snug text-ink group-hover:text-red">
            <Link href={`/stories/${story.slug}`}>{story.title}</Link>
          </h3>
          <p className="text-sm leading-relaxed text-muted">{story.dek}</p>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 font-mono text-[11px] text-muted">
          <span>{story.authorName}</span>
          <Link
            href={`/stories/${story.slug}`}
            className="inline-flex items-center gap-0.5 font-semibold text-red group-hover:underline"
          >
            Read <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`zine-card group flex flex-col overflow-hidden ${
        variant === "feature" ? "md:grid md:grid-cols-12" : ""
      }`}
    >
      <Link
        href={`/stories/${story.slug}`}
        className={`relative block overflow-hidden bg-paper-deep ${
          variant === "feature" ? "md:col-span-6" : "aspect-[16/10]"
        }`}
      >
        <Image
          src={story.heroImage}
          alt={story.heroAlt}
          width={800}
          height={500}
          unoptimized
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div
        className={`flex flex-1 flex-col justify-between p-5 ${
          variant === "feature" ? "md:col-span-6 md:p-7" : ""
        }`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionLabel text={story.section} href={`/topics/${story.topicSlug}`} />
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
              <Clock className="h-3 w-3" />
              {story.readingTime}
            </span>
          </div>

          <h3
            className={`font-serif leading-tight text-ink group-hover:text-red ${
              variant === "feature" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
            }`}
          >
            <Link href={`/stories/${story.slug}`}>{story.title}</Link>
          </h3>

          <p className="text-sm leading-relaxed text-muted">{story.dek}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 font-mono text-xs text-muted">
          <div>
            <span className="font-semibold text-ink">{story.authorName}</span>
            <span className="mx-1.5 text-rule">·</span>
            <span>{story.publishedDate}</span>
          </div>
          <Link
            href={`/stories/${story.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-red hover:text-dark-red"
          >
            Read <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
