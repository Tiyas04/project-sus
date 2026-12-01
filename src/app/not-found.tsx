import Link from "next/link";
import { Radio } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className=" border-2 border-ink bg-warm-white p-10 shadow-[6px_6px_0_#2A1B18]">
        <Radio className="mx-auto h-10 w-10 text-red" />
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-orange">
          404 · Carrier Signal Lost
        </p>
        <h1 className="mt-2 font-serif text-4xl text-ink">Page Not Tuned In</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Looks like this frequency isn&apos;t broadcasting right now. Head back to the
          cover page or browse our latest PDF editions.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className=" border-2 border-ink bg-red px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white"
          >
            Back to Cover
          </Link>
          <Link
            href="/newsletter"
            className="border-2 border-ink bg-paper px-4 py-2 font-mono text-xs font-bold uppercase text-ink"
          >
            Newsletter PDFs
          </Link>
        </div>
      </div>
    </div>
  );
}
