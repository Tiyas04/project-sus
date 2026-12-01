"use client";

import { useState } from "react";
import { Download, ExternalLink, Eye, EyeOff, Maximize2, Minimize2, FileText } from "lucide-react";

interface IssuePdfViewerProps {
  pdfUrl: string;
  title: string;
  issueNumber: string;
  pageCount: number;
  defaultOpen?: boolean;
}

export function IssuePdfViewer({
  pdfUrl,
  title,
  issueNumber,
  pageCount,
  defaultOpen = true,
}: IssuePdfViewerProps) {
  const [viewerOpen, setViewerOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="pdf-reader"
      aria-label={`PDF Reader for ${issueNumber}: ${title}`}
      className="border-2 border-ink bg-warm-white shadow-[5px_5px_0_#2A1B18]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-paper-deep px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center border border-ink bg-theme-primary text-theme-primary-fg">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-theme-primary">
              {issueNumber} · Digital Edition
            </p>
            <h2 className="font-serif text-lg text-ink sm:text-xl">
              {title} ({pageCount} Pages)
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-ink bg-warm-white px-3 py-1.5 font-mono text-xs font-semibold text-ink transition hover:bg-paper"
          >
            {viewerOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {viewerOpen ? "Hide Reader" : "View Edition"}
          </button>

          {viewerOpen && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="hidden items-center gap-1.5 border border-rule bg-warm-white px-3 py-1.5 font-mono text-xs font-semibold text-ink transition hover:border-ink sm:inline-flex"
            >
              {expanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Compact
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Tall View
                </>
              )}
            </button>
          )}

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-ink bg-theme-secondary px-3 py-1.5 font-mono text-xs font-bold text-theme-secondary-fg transition hover:bg-theme-primary hover:text-theme-primary-fg"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Tab
          </a>

          <a
            href={pdfUrl}
            download
            className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3 py-1.5 font-mono text-xs font-bold text-paper transition hover:bg-theme-primary"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </a>
        </div>
      </div>

      {viewerOpen ? (
        <div className="bg-ink/5 p-3 sm:p-4">
          <div className="overflow-hidden border border-rule bg-warm-white">
            <iframe
              src={`${pdfUrl}#view=FitH`}
              title={`${issueNumber} - ${title} PDF`}
              className={`w-full transition-all ${expanded ? "h-[780px]" : "h-[540px]"}`}
            />
          </div>
          <p className="mt-2 text-center font-mono text-[11px] text-muted">
            If your browser blocks inline PDF previews, use &ldquo;Open Tab&rdquo; or &ldquo;Download PDF&rdquo; above.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted">
            PDF viewer is collapsed. Click <strong>View Edition</strong> to read {issueNumber} right on this page.
          </p>
          <button
            type="button"
            onClick={() => setViewerOpen(true)}
            className="border-2 border-ink bg-theme-primary px-4 py-2 font-mono text-xs font-bold uppercase text-theme-primary-fg shadow-[2px_2px_0_#2A1B18]"
          >
            Launch PDF Reader
          </button>
        </div>
      )}
    </section>
  );
}
