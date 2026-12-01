"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import {
  buildCsvTemplate,
  SHEET_TEMPLATES,
  type SheetResourceKey,
} from "@/lib/cms/sheet-templates";

interface SheetUploadPanelProps {
  resource: SheetResourceKey;
  onImported: () => Promise<void> | void;
  onStatus: (status: { kind: "ok" | "err"; text: string }) => void;
}

export function SheetUploadPanel({
  resource,
  onImported,
  onStatus,
}: SheetUploadPanelProps) {
  const spec = SHEET_TEMPLATES[resource];
  const [fileName, setFileName] = useState<string>("");
  const [parsedRows, setParsedRows] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);

  function handleDownloadCsvTemplate() {
    const csv = buildCsvTemplate(resource);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ece-rnc-${resource}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadXlsxTemplate() {
    const ws = XLSX.utils.json_to_sheet([spec.sampleRow], {
      header: spec.headers,
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, resource.slice(0, 30));
    XLSX.writeFile(wb, `ece-rnc-${resource}-template.xlsx`);
  }

  async function handleFileSelect(file: File) {
    try {
      const buf = await file.arrayBuffer();
      const workbook = XLSX.read(buf, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        onStatus({ kind: "err", text: "The selected sheet has no tabs." });
        return;
      }
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[sheetName],
        { defval: "" },
      );
      if (rows.length === 0) {
        onStatus({ kind: "err", text: "No data rows found in uploaded sheet." });
        return;
      }
      setFileName(file.name);
      setParsedRows(rows);
      onStatus({
        kind: "ok",
        text: `Extracted ${rows.length} row(s) from ${file.name}. Review preview and click Import.`,
      });
    } catch {
      onStatus({
        kind: "err",
        text: "Could not read file. Upload a valid .xlsx, .xls, or .csv sheet.",
      });
    }
  }

  async function handleImport() {
    if (parsedRows.length === 0) return;
    setImporting(true);
    try {
      const res = await fetch(`/api/cms/${resource}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: parsedRows }),
      });
      const data = await res.json();
      if (!res.ok) {
        onStatus({
          kind: "err",
          text: data.error || "Sheet import failed.",
        });
        return;
      }
      setParsedRows([]);
      setFileName("");
      await onImported();
      const skipMsg =
        data.skippedCount > 0
          ? ` (${data.skippedCount} skipped: ${data.errors?.[0] ?? ""})`
          : "";
      onStatus({
        kind: "ok",
        text: `Imported ${data.importedCount} ${spec.label} row(s) to Supabase.${skipMsg}`,
      });
    } catch {
      onStatus({ kind: "err", text: "Network error during sheet import." });
    } finally {
      setImporting(false);
    }
  }

  const previewHeaders = spec.headers.slice(0, 4);

  return (
    <div className="space-y-3 border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_#2A1B18]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink pb-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-theme-primary">
            <FileSpreadsheet className="h-4 w-4" />
            Bulk Upload via Sheet ({spec.label})
          </p>
          <p className="mt-1 text-xs text-ink-muted">{spec.notes}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCsvTemplate}
            className="inline-flex items-center gap-1 border border-ink bg-warm-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <Download className="h-3 w-3" />
            CSV Template
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsxTemplate}
            className="inline-flex items-center gap-1 border border-ink bg-warm-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-theme-secondary hover:text-theme-secondary-fg"
          >
            <Download className="h-3 w-3" />
            XLSX Template
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink bg-theme-secondary px-3.5 py-2 font-mono text-xs font-bold uppercase text-theme-secondary-fg hover:bg-orange">
          <Upload className="h-3.5 w-3.5" />
          {fileName ? `Replace Sheet (${fileName})` : "Choose .XLSX / .CSV Sheet"}
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelect(f);
            }}
          />
        </label>

        {parsedRows.length > 0 && (
          <button
            type="button"
            disabled={importing}
            onClick={handleImport}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-teal px-4 py-2 font-mono text-xs font-bold uppercase text-warm-white hover:bg-ink disabled:opacity-60"
          >
            {importing
              ? "Importing Rows..."
              : `Export & Import ${parsedRows.length} Row(s) to Database`}
          </button>
        )}
      </div>

      {parsedRows.length > 0 && (
        <div className="overflow-x-auto border border-ink bg-warm-white">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="border-b border-ink bg-paper-deep text-ink">
              <tr>
                <th className="px-2 py-1.5">#</th>
                {previewHeaders.map((h) => (
                  <th key={h} className="px-2 py-1.5 uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {parsedRows.slice(0, 5).map((row, idx) => (
                <tr key={idx}>
                  <td className="px-2 py-1.5 text-ink-muted">{idx + 1}</td>
                  {previewHeaders.map((h) => (
                    <td key={h} className="max-w-[180px] truncate px-2 py-1.5 text-ink">
                      {String(row[h] ?? row[h.toLowerCase()] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {parsedRows.length > 5 && (
            <p className="border-t border-rule px-2 py-1 font-mono text-[10px] text-ink-muted">
              Showing first 5 of {parsedRows.length} extracted rows.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
