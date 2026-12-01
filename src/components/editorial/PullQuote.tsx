interface PullQuoteProps {
  quote: string;
  attribution?: string;
}

export function PullQuote({ quote, attribution }: PullQuoteProps) {
  return (
    <blockquote className="my-8 -2xl border-l-4 border-red bg-paper-deep/90 px-6 py-5">
      <p className="font-serif text-xl italic leading-relaxed text-ink sm:text-2xl">
        &ldquo;{quote}&rdquo;
      </p>
      {attribution && (
        <footer className="mt-2 font-mono text-xs uppercase tracking-wider text-muted">
          — {attribution}
        </footer>
      )}
    </blockquote>
  );
}
