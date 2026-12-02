"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Layers,
  Upload,
} from "lucide-react";
import {
  buildMastersheetWorkbook,
  buildUnifiedMastersheetCsv,
  extractMastersheetFromArrayBuffer,
  MASTER_SECTION_ORDER,
  MASTER_UNIFIED_HEADERS,
  SHEET_TEMPLATES,
  type MastersheetExtractionResult,
  type SheetResourceKey,
} from "@/lib/cms/sheet-templates";
import { validateBatchForResource } from "@/lib/cms/sheet-validator";
import type {
  AchievementItem,
  CampusEvent,
  CampusStory,
  DepartmentLab,
  DepartmentNewsItem,
  EditorialUser,
  GalleryItem,
  IssueEdition,
  LeadershipMessage,
  PersonProfile,
} from "@/types/editorial";

interface MastersheetLiveData {
  issues: IssueEdition[];
  events: CampusEvent[];
  news: DepartmentNewsItem[];
  achievements: AchievementItem[];
  people: PersonProfile[];
  labs: DepartmentLab[];
  gallery: GalleryItem[];
  campus: CampusStory[];
  leadership: LeadershipMessage[];
}

interface MastersheetUploaderProps {
  teamUser: EditorialUser;
  liveData: MastersheetLiveData;
}

interface SectionPreviewSummary {
  resource: SheetResourceKey;
  label: string;
  rawCount: number;
  validCount: number;
  errorCount: number;
  previews: {
    rowNumber: number;
    normalized: Record<string, unknown>;
    error?: string;
  }[];
  errors: string[];
}

interface ImportOutcome {
  resource: SheetResourceKey;
  label: string;
  submittedCount: number;
  importedCount: number;
  skippedCount: number;
  errors: string[];
  dbError?: string;
}

function formatCellValue(val: unknown): string {
  if (Array.isArray(val)) return val.join("; ");
  if (val === undefined || val === null) return "";
  return String(val);
}

function mapLiveDataToExportRows(
  liveData: MastersheetLiveData,
): Partial<Record<SheetResourceKey, Record<string, unknown>[]>> {
  return {
    issues: liveData.issues.map((i) => ({
      issueNumber: i.issueNumber,
      volume: i.volume,
      title: i.title,
      subtitle: i.subtitle,
      theme: i.theme,
      publishedDate: i.publishedDate,
      seasonLabel: i.seasonLabel,
      pageCount: i.pageCount,
      pdfUrl: i.pdfUrl,
      coverImage: i.coverImage,
      editorName: i.editorName,
      editorsNote: i.editorsNote,
      highlights: i.highlights.join(";"),
    })),
    events: liveData.events.map((e) => ({
      title: e.title,
      eventDate: e.date,
      location: e.location,
      category: e.category,
      description: e.description,
      highlights: e.highlights.join(";"),
      image: e.image,
      status: e.status,
    })),
    news: liveData.news.map((n) => ({
      code: n.code,
      title: n.title,
      category: n.category,
      newsType: "Department Dispatch",
      dateLabel: n.date,
      authorOrSource: n.authorOrSource,
      summary: n.summary,
      body: n.body.join("|"),
      tags: n.tags.join(","),
    })),
    achievements: liveData.achievements.map((a) => ({
      title: a.title,
      recipient: a.recipient,
      category: a.category,
      dateLabel: a.date,
      summary: a.summary,
      tag: a.tag,
    })),
    people: liveData.people.map((p) => ({
      name: p.name,
      role: p.role,
      category: p.category,
      batchOrLab: p.batchOrLab,
      bio: p.bio,
      works: (p.works ?? []).join(";"),
      quote: p.quote,
      photoUrl: p.photoUrl ?? "",
      initials: p.initials,
      avatarColor: p.avatarColor,
    })),
    labs: liveData.labs.map((l) => ({
      code: l.code,
      name: l.name,
      leadFaculty: l.leadFaculty,
      focusAreas: l.focusAreas.join(","),
      equipment: l.equipment.join(","),
      summary: l.summary,
      recentWork: l.recentWork,
    })),
    gallery: liveData.gallery.map((g) => ({
      frameCode: g.frameCode,
      title: g.title,
      caption: g.caption,
      photographer: g.photographer,
      dateLabel: g.date,
      location: g.location,
      exposure: g.exposure,
      category: g.category,
      imageUrl: g.image,
      alt: g.alt,
      aspect: g.aspect,
    })),
    campus: liveData.campus.map((c) => ({
      title: c.title,
      dek: c.dek,
      zoneId: c.zoneId,
      category: c.category,
      authorName: c.authorName,
      authorRole: c.authorRole,
      publishedDate: c.publishedDate,
      heroImage: c.heroImage,
      heroCredit: c.heroCredit,
      heroAlt: c.heroAlt,
      pullQuote: c.pullQuote ?? "",
      tags: c.tags.join(","),
      body: c.body.join("|"),
    })),
    leadership: liveData.leadership.map((m, idx) => ({
      stamp: m.stamp,
      roleTitle: m.roleTitle,
      personName: m.personName,
      designation: m.designation,
      initials: m.initials,
      accentColor: m.accentColor,
      headline: m.headline,
      message: m.message,
      signoff: m.signoff,
      sortOrder: idx + 1,
    })),
  };
}

export function MastersheetUploader({
  teamUser,
  liveData,
}: MastersheetUploaderProps) {
  const router = useRouter();
  const [fileName, setFileName] = useState("");
  const [extraction, setExtraction] = useState<MastersheetExtractionResult | null>(
    null,
  );
  const [sectionSummaries, setSectionSummaries] = useState<SectionPreviewSummary[]>(
    [],
  );
  const [activePreview, setActivePreview] = useState<SheetResourceKey>("issues");
  const [statusBanner, setStatusBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const [outcomes, setOutcomes] = useState<ImportOutcome[] | null>(null);

  function handleDownloadMultiTabTemplate() {
    const wb = buildMastersheetWorkbook();
    XLSX.writeFile(wb, "ece-rnc-mastersheet-template.xlsx");
  }

  function handleDownloadUnifiedCsvTemplate() {
    const csv = buildUnifiedMastersheetCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ece-rnc-unified-mastersheet-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportLiveDatabase() {
    const mapped = mapLiveDataToExportRows(liveData);
    const wb = buildMastersheetWorkbook(mapped);
    XLSX.writeFile(wb, "ece-rnc-live-mastersheet.xlsx");
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setOutcomes(null);
    setStatusBanner(null);

    try {
      const buf = await file.arrayBuffer();
      const extracted = extractMastersheetFromArrayBuffer(buf);

      const summaries: SectionPreviewSummary[] = [];
      for (const key of MASTER_SECTION_ORDER) {
        const rows = extracted.sections[key];
        if (!rows || rows.length === 0) continue;
        const validated = validateBatchForResource(key, rows);
        summaries.push({
          resource: key,
          label: SHEET_TEMPLATES[key].label,
          rawCount: rows.length,
          validCount: validated.validRows.length,
          errorCount: validated.errors.length,
          previews: validated.previews,
          errors: validated.errors,
        });
      }

      if (summaries.length === 0) {
        setExtraction(null);
        setSectionSummaries([]);
        setFileName("");
        setStatusBanner({
          kind: "err",
          text: "No matching CMS rows could be extracted. Download the .XLSX Mastersheet template (9 tabs) or Unified .CSV template (with `section` column) and try again.",
        });
        return;
      }

      setFileName(file.name);
      setExtraction(extracted);
      setSectionSummaries(summaries);
      setActivePreview(summaries[0].resource);

      const totalValid = summaries.reduce((acc, s) => acc + s.validCount, 0);
      const totalErrors = summaries.reduce((acc, s) => acc + s.errorCount, 0);
      setStatusBanner({
        kind: totalValid > 0 ? "ok" : "err",
        text: `Extracted ${summaries.length} section(s) from ${file.name} (${extracted.detectedMode === "multi-tab" ? "Multi-Tab Workbook" : "Unified Mastersheet"}): ${totalValid} valid row(s), ${totalErrors} needing attention.`,
      });
    } catch {
      setStatusBanner({
        kind: "err",
        text: "Unable to parse the selected file. Please upload a valid .xlsx, .xls, or .csv mastersheet.",
      });
    }
  }

  async function handleImportAll() {
    if (!extraction) return;
    setImporting(true);
    setStatusBanner(null);

    try {
      const res = await fetch("/api/cms/mastersheet/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: extraction.sections }),
      });
      const data = (await res.json()) as {
        totalImported?: number;
        totalSkipped?: number;
        outcomes?: ImportOutcome[];
        error?: string;
      };

      if (data.outcomes) {
        setOutcomes(data.outcomes);
      }

      if (!res.ok) {
        setStatusBanner({
          kind: "err",
          text: data.error || "Mastersheet import encountered errors.",
        });
        return;
      }

      setStatusBanner({
        kind: "ok",
        text: `Mastersheet imported: ${data.totalImported ?? 0} row(s) saved across ${data.outcomes?.filter((o) => o.importedCount > 0).length ?? 0} section(s)${data.totalSkipped ? ` (${data.totalSkipped} skipped)` : ""}.`,
      });
      setExtraction(null);
      setSectionSummaries([]);
      setFileName("");
      router.refresh();
    } catch {
      setStatusBanner({
        kind: "err",
        text: "Network error during mastersheet import.",
      });
    } finally {
      setImporting(false);
    }
  }

  const totalValidRows = sectionSummaries.reduce((acc, s) => acc + s.validCount, 0);
  const currentSummary = sectionSummaries.find((s) => s.resource === activePreview);
  const currentHeaders = SHEET_TEMPLATES[activePreview]?.headers ?? [];

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-warm-white p-5 shadow-retro">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 border border-ink bg-paper px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
            >
              <ArrowLeft className="h-3 w-3" />
              Editorial Studio
            </Link>
            <span className="border border-ink bg-theme-primary px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-theme-primary-fg">
              {teamUser.role === "admin" ? "ADMIN" : "STUDENT BODY"}
            </span>
          </div>
          <h1 className="pt-1 font-serif text-3xl text-ink">
            All-Fields Mastersheet Upload Hub
          </h1>
          <p className="text-xs text-ink-muted">
            Import every section and every CMS field from a single multi-tab{" "}
            <code>.xlsx</code> workbook or unified flat <code>.csv</code> sheet.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportLiveDatabase}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper-light px-3.5 py-2 font-mono text-xs font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <Database className="h-3.5 w-3.5" />
            Export Live DB (.XLSX)
          </button>
          <button
            type="button"
            onClick={handleDownloadMultiTabTemplate}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-warm-white px-3.5 py-2 font-mono text-xs font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <Download className="h-3.5 w-3.5" />
            Mastersheet .XLSX
          </button>
          <button
            type="button"
            onClick={handleDownloadUnifiedCsvTemplate}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-warm-white px-3.5 py-2 font-mono text-xs font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <Download className="h-3.5 w-3.5" />
            Unified Flat .CSV
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`flex items-center justify-between gap-3 border-2 border-ink p-4 font-mono text-xs font-bold ${
            statusBanner.kind === "ok"
              ? "bg-teal text-warm-white"
              : "bg-red text-warm-white"
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="border border-warm-white px-2 py-0.5 uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Upload & Extract Panel */}
      <section className="space-y-5 border-2 border-ink bg-paper p-6 shadow-[5px_5px_0_#2A1B18]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary">
              <Layers className="h-4 w-4" />
              Step 1 · Select &amp; Inspect Mastersheet
            </p>
            <p className="text-xs text-ink-muted">
              Supports <strong>9-tab Excel workbooks</strong> (<code>issues</code>,{" "}
              <code>events</code>, <code>news</code>, <code>achievements</code>,{" "}
              <code>people</code>, <code>labs</code>, <code>gallery</code>,{" "}
              <code>campus</code>, <code>leadership</code>) as well as{" "}
              <strong>single-sheet files</strong> using a <code>section</code> column
              across all {MASTER_UNIFIED_HEADERS.length} fields.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 border-2 border-ink bg-theme-secondary px-4 py-2.5 font-mono text-xs font-bold uppercase text-theme-secondary-fg shadow-[3px_3px_0_#2A1B18] transition hover:bg-orange">
              <Upload className="h-4 w-4" />
              {fileName ? `Replace (${fileName})` : "Upload Mastersheet (.XLSX / .CSV)"}
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleFileSelect}
              />
            </label>

            {sectionSummaries.length > 0 && (
              <button
                type="button"
                disabled={importing || totalValidRows === 0}
                onClick={handleImportAll}
                className="inline-flex items-center gap-2 border-2 border-ink bg-teal px-5 py-2.5 font-mono text-xs font-bold uppercase text-warm-white shadow-[3px_3px_0_#2A1B18] transition hover:bg-ink disabled:opacity-60"
              >
                <FileSpreadsheet className="h-4 w-4" />
                {importing
                  ? "Importing All Sections..."
                  : `Import ${totalValidRows} Valid Row(s) Across ${sectionSummaries.length} Section(s)`}
              </button>
            )}
          </div>
        </div>

        {/* Live Section Extraction Preview */}
        {sectionSummaries.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {sectionSummaries.map((s) => (
                <button
                  key={s.resource}
                  type="button"
                  onClick={() => setActivePreview(s.resource)}
                  className={`border-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                    activePreview === s.resource
                      ? "border-ink bg-theme-primary text-theme-primary-fg shadow-[2px_2px_0_#2A1B18]"
                      : "border-ink bg-warm-white text-ink hover:bg-paper-deep"
                  }`}
                >
                  {s.resource} ({s.validCount}/{s.rawCount} OK)
                </button>
              ))}
            </div>

            {extraction && extraction.unassignedRows > 0 && (
              <p className="border border-orange bg-orange/15 px-3 py-2 font-mono text-[11px] text-ink">
                Note: {extraction.unassignedRows} row(s) had an unrecognized or missing{" "}
                <code>section</code> column value and were skipped.
              </p>
            )}

            {currentSummary && (
              <div className="space-y-2">
                {currentSummary.errors.length > 0 && (
                  <div className="border border-red bg-red/10 p-3 font-mono text-[11px] text-red">
                    <p className="font-bold uppercase">
                      Validation issues in {currentSummary.label}:
                    </p>
                    <ul className="mt-1 list-disc pl-5">
                      {currentSummary.errors.slice(0, 5).map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="overflow-x-auto border-2 border-ink bg-warm-white">
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="border-b-2 border-ink bg-paper-deep text-ink">
                      <tr>
                        <th className="px-2.5 py-2">#</th>
                        <th className="px-2.5 py-2 uppercase">Check</th>
                        {currentHeaders.map((h) => (
                          <th key={h} className="whitespace-nowrap px-2.5 py-2 uppercase">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule">
                      {currentSummary.previews.slice(0, 12).map((item) => (
                        <tr key={item.rowNumber}>
                          <td className="px-2.5 py-1.5 text-ink-muted">
                            {item.rowNumber}
                          </td>
                          <td className="px-2.5 py-1.5">
                            {item.error ? (
                              <span
                                title={item.error}
                                className="inline-flex items-center gap-1 text-red"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Error
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-teal">
                                <CheckCircle2 className="h-3 w-3" />
                                Ready
                              </span>
                            )}
                          </td>
                          {currentHeaders.map((h) => (
                            <td
                              key={h}
                              className="max-w-[200px] truncate px-2.5 py-1.5 text-ink"
                            >
                              {formatCellValue(item.normalized[h])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Import Outcomes Table */}
        {outcomes && outcomes.length > 0 && (
          <div className="space-y-2 border-2 border-ink bg-warm-white p-4">
            <p className="font-mono text-xs font-bold uppercase text-ink">
              Mastersheet Import Summary
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {outcomes.map((o) => (
                <div
                  key={o.resource}
                  className="border border-ink bg-paper p-3 font-mono text-[11px]"
                >
                  <p className="font-bold uppercase text-ink">{o.label}</p>
                  <p className="mt-1 text-teal">
                    Imported: <strong>{o.importedCount}</strong> / {o.submittedCount}
                  </p>
                  {o.skippedCount > 0 && (
                    <p className="text-red">Skipped: {o.skippedCount}</p>
                  )}
                  {o.dbError && <p className="mt-1 text-red">{o.dbError}</p>}
                  {o.errors[0] && !o.dbError && (
                    <p className="mt-1 truncate text-red" title={o.errors[0]}>
                      {o.errors[0]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Every Field Reference */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Complete Mastersheet Schema Reference (All 9 CMS Sections)
          </h2>
          <p className="text-xs text-ink-muted">
            Header matching is case-insensitive and ignores underscores/spaces. Multi-value
            fields accept semicolons (<code>;</code>) or commas; story body paragraphs use{" "}
            <code>|</code> or newlines.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MASTER_SECTION_ORDER.map((key) => {
            const spec = SHEET_TEMPLATES[key];
            const liveCount = liveData[key].length;
            return (
              <div
                key={key}
                className="flex flex-col justify-between border-2 border-ink bg-warm-white p-4 shadow-[4px_4px_0_#2A1B18]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-ink pb-2">
                    <span className="bg-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-warm-white">
                      Tab: {key}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-teal">
                      {liveCount} in DB
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-ink">
                    {spec.label}
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {spec.headers.map((h) => (
                      <code
                        key={h}
                        className="border border-rule bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink"
                      >
                        {h}
                      </code>
                    ))}
                  </div>
                </div>
                <p className="mt-3 border-t border-rule pt-2 font-mono text-[10px] text-ink-muted">
                  {spec.notes}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
