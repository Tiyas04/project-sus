import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bell, Clock } from "lucide-react";
import {
  getPublicDepartmentNews,
  getPublicNewsBySlug,
} from "@/lib/server/cms-repository";
import { SectionLabel } from "@/components/editorial/SectionLabel";

export async function generateMetadata({
  params,
}: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicNewsBySlug(slug);
  if (!article) return { title: "News Article Not Found" };
  return {
    title: article.title,
    description: article.summary,
  };
}

async function NewsArticleContent({
  params,
}: Pick<PageProps<"/news/[slug]">, "params">) {
  const { slug } = await params;
  const article = await getPublicNewsBySlug(slug);
  if (!article) notFound();

  const allNews = await getPublicDepartmentNews();
  const moreNews = allNews
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6">
      <div>
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dept. News
        </Link>
      </div>

      <header className="space-y-5 border-b-2 border-ink pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel text={article.category} tone="orange" />
          <span className="border border-ink bg-paper px-2.5 py-0.5 font-mono text-[11px] font-bold text-theme-primary">
            {article.code}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
            <Clock className="h-3.5 w-3.5" />
            {article.readTime}
          </span>
          <span className="font-mono text-xs text-muted">{article.date}</span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
          {article.title}
        </h1>

        <p className="text-lg leading-relaxed text-muted sm:text-xl">
          {article.summary}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-ink">
            <Bell className="h-3.5 w-3.5 text-theme-primary" />
            {article.authorOrSource}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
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

      <div className="space-y-6 border-2 border-ink bg-warm-white p-6 shadow-[5px_5px_0_#2A1B18] sm:p-10">
        {article.body.map((paragraph, idx) => (
          <p
            key={idx}
            className={`text-base leading-[1.85] text-ink sm:text-lg ${
              idx === 0 ? "drop-cap" : ""
            }`}
          >
            {paragraph}
          </p>
        ))}
      </div>

      <section className="space-y-5 border-t-2 border-ink pt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ink sm:text-3xl">
            More Recent Department News
          </h2>
          <Link
            href="/news"
            className="font-mono text-xs font-bold uppercase text-theme-primary hover:underline"
          >
            All News &rarr;
          </Link>
        </div>

        <div className="grid gap-[2px] border-2 border-ink bg-ink md:grid-cols-3">
          {moreNews.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between bg-warm-white p-5"
            >
              <div className="space-y-2">
                <span className="font-mono text-[10px] font-bold uppercase text-cobalt">
                  {item.category} &middot; {item.date}
                </span>
                <h3 className="font-serif text-lg leading-snug text-ink">
                  {item.title}
                </h3>
              </div>
              <Link
                href={`/news/${item.slug}`}
                className="mt-4 inline-block font-mono text-xs font-bold uppercase text-theme-primary hover:underline"
              >
                Read Full Article &rarr;
              </Link>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

export default function DepartmentNewsArticlePage(props: PageProps<"/news/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 font-mono text-xs uppercase text-muted">
          Loading department dispatch...
        </div>
      }
    >
      <NewsArticleContent params={props.params} />
    </Suspense>
  );
}
