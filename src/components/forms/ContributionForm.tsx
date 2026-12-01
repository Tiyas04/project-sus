"use client";

import { useState, type FormEvent } from "react";
import { Award, CheckCircle2, FileText, Newspaper, PenSquare, Send } from "lucide-react";
import { SUBMISSION_TYPES, unverifiedSubmissionSchema } from "@/lib/validation/forms";

type SubmissionType = (typeof SUBMISSION_TYPES)[number];

const TYPE_OPTIONS: {
  id: SubmissionType;
  label: string;
  desc: string;
  categories: string[];
}[] = [
  {
    id: "campus_story",
    label: "Campus Life Draft",
    desc: "Hostel, lab night, canteen, or student culture story",
    categories: ["Campus Life", "Department", "Hostel & Labs", "Culture"],
  },
  {
    id: "achievement_nomination",
    label: "Achievement Nomination",
    desc: "Nominate a student, team, or faculty win",
    categories: ["Research", "Competition", "Hardware", "Community"],
  },
  {
    id: "department_news",
    label: "Department News",
    desc: "Lab update, seminar, tapeout, or alumni news",
    categories: ["Department", "Research", "Academic", "Alumni & Careers", "Lab Notice"],
  },
  {
    id: "report",
    label: "Event / Lab Report",
    desc: "Workshop recap, SDR test log, or club report",
    categories: ["Department", "Research", "Academic", "Lab Notice"],
  },
];

const NEWS_TYPES = [
  "Lab Notice",
  "Research Milestone",
  "Alumni Update",
  "Event Recap",
  "Club Dispatch",
  "General Notice",
];

export function ContributionForm() {
  const [submissionType, setSubmissionType] = useState<SubmissionType>("campus_story");
  const [category, setCategory] = useState<string>("Campus Life");
  const [newsType, setNewsType] = useState<string>("General Notice");
  const [recipientOrSubject, setRecipientOrSubject] = useState("");
  const [title, setTitle] = useState("");
  const [dek, setDek] = useState("");
  const [body, setBody] = useState("");
  const [pullQuote, setPullQuote] = useState("");
  const [submitterName, setSubmitterName] = useState("");
  const [submitterContact, setSubmitterContact] = useState("");
  const [submitterAffiliation, setSubmitterAffiliation] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const activeConfig =
    TYPE_OPTIONS.find((opt) => opt.id === submissionType) ?? TYPE_OPTIONS[0];

  const handleTypeChange = (nextType: SubmissionType) => {
    setSubmissionType(nextType);
    const nextCfg = TYPE_OPTIONS.find((opt) => opt.id === nextType) ?? TYPE_OPTIONS[0];
    setCategory(nextCfg.categories[0]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = unverifiedSubmissionSchema.safeParse({
      submissionType,
      category,
      newsType:
        submissionType === "department_news" || submissionType === "report"
          ? newsType
          : undefined,
      title,
      dek,
      body,
      pullQuote,
      recipientOrSubject,
      submitterName,
      submitterContact,
      submitterAffiliation,
      consentChecked,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(data.error || "Failed to send submission.");
        return;
      }

      setSubmittedTitle(parsed.data.title);
      setTitle("");
      setDek("");
      setBody("");
      setPullQuote("");
      setRecipientOrSubject("");
      setConsentChecked(false);
    } catch {
      setServerError("Network error while sending submission.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTitle) {
    return (
      <div className="border-2 border-ink bg-warm-white p-8 text-center shadow-[5px_5px_0_#2A1B18]">
        <CheckCircle2 className="mx-auto h-10 w-10 text-teal" />
        <h2 className="mt-3 font-serif text-3xl text-ink">
          Sent to Unverified Queue!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your submission <strong className="text-ink">&ldquo;{submittedTitle}&rdquo;</strong>{" "}
          has been stored under <strong className="text-ink">Unverified Submissions</strong>{" "}
          for the ECE-RNC Admin &amp; Student Body editorial team. It will appear on the
          public website only after verification.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedTitle(null)}
          className="mt-6 border-2 border-ink bg-theme-secondary px-5 py-2.5 font-mono text-xs font-bold uppercase text-theme-secondary-fg shadow-[2px_2px_0_#2A1B18]"
        >
          Submit Another Draft or Nomination
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 border-2 border-ink bg-warm-white p-6 shadow-[6px_6px_0_#2A1B18] sm:p-8"
    >
      {/* Submission Type Selector */}
      <div className="space-y-2">
        <p className="font-mono text-xs font-bold uppercase text-ink">
          1. What would you like to submit? (No login required)
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TYPE_OPTIONS.map((opt) => {
            const active = submissionType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTypeChange(opt.id)}
                className={`border-2 p-3 text-left transition ${
                  active
                    ? "border-ink bg-theme-primary text-theme-primary-fg shadow-[3px_3px_0_#2A1B18]"
                    : "border-rule bg-paper text-ink hover:border-ink"
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  {opt.id === "achievement_nomination" ? (
                    <Award className="h-3.5 w-3.5" />
                  ) : opt.id === "department_news" ? (
                    <Newspaper className="h-3.5 w-3.5" />
                  ) : opt.id === "report" ? (
                    <FileText className="h-3.5 w-3.5" />
                  ) : (
                    <PenSquare className="h-3.5 w-3.5" />
                  )}
                  <span>{opt.label}</span>
                </div>
                <p
                  className={`mt-1 text-xs ${
                    active ? "text-warm-white/90" : "text-muted"
                  }`}
                >
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category & News Type */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sub-category" className="block font-mono text-xs font-bold uppercase text-ink">
            Category
          </label>
          <select
            id="sub-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
          >
            {activeConfig.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {(submissionType === "department_news" || submissionType === "report") && (
          <div>
            <label htmlFor="sub-newstype" className="block font-mono text-xs font-bold uppercase text-ink">
              Type of News / Report
            </label>
            <select
              id="sub-newstype"
              value={newsType}
              onChange={(e) => setNewsType(e.target.value)}
              className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
            >
              {NEWS_TYPES.map((nt) => (
                <option key={nt} value={nt}>
                  {nt}
                </option>
              ))}
            </select>
          </div>
        )}

        {submissionType === "achievement_nomination" && (
          <div>
            <label htmlFor="sub-recipient" className="block font-mono text-xs font-bold uppercase text-ink">
              Nominee / Team Name
            </label>
            <input
              id="sub-recipient"
              type="text"
              value={recipientOrSubject}
              onChange={(e) => setRecipientOrSubject(e.target.value)}
              placeholder="e.g., Team PulseNode (3rd Year ECE)"
              className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
        )}
      </div>

      {/* Title & Summary */}
      <div>
        <label htmlFor="sub-title" className="block font-mono text-xs font-bold uppercase text-ink">
          Headline / Achievement Title
        </label>
        <input
          id="sub-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your draft, report, news item, or nomination a clear title"
          className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.title && <p className="mt-1 text-xs text-red">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="sub-dek" className="block font-mono text-xs font-bold uppercase text-ink">
          Short Summary (1–2 sentences)
        </label>
        <input
          id="sub-dek"
          type="text"
          value={dek}
          onChange={(e) => setDek(e.target.value)}
          placeholder="Concise summary for readers..."
          className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.dek && <p className="mt-1 text-xs text-red">{errors.dek}</p>}
      </div>

      <div>
        <label htmlFor="sub-body" className="block font-mono text-xs font-bold uppercase text-ink">
          Full Draft / Details (Separate paragraphs with blank lines)
        </label>
        <textarea
          id="sub-body"
          rows={6}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write the full campus story, report details, news dispatch, or achievement context..."
          className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.body && <p className="mt-1 text-xs text-red">{errors.body}</p>}
      </div>

      {submissionType === "campus_story" && (
        <div>
          <label htmlFor="sub-quote" className="block font-mono text-xs font-bold uppercase text-ink">
            Optional Pull Quote
          </label>
          <input
            id="sub-quote"
            type="text"
            value={pullQuote}
            onChange={(e) => setPullQuote(e.target.value)}
            placeholder="A memorable line from the story..."
            className="mt-1.5 w-full border border-ink bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
        </div>
      )}

      {/* Submitter Info (kept private for verification) */}
      <div className="grid gap-4 border-t border-rule pt-4 sm:grid-cols-3">
        <div>
          <label htmlFor="sub-name" className="block font-mono text-xs font-bold uppercase text-ink">
            Your Name
          </label>
          <input
            id="sub-name"
            type="text"
            value={submitterName}
            onChange={(e) => setSubmitterName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
          {errors.submitterName && <p className="mt-1 text-xs text-red">{errors.submitterName}</p>}
        </div>

        <div>
          <label htmlFor="sub-email" className="block font-mono text-xs font-bold uppercase text-ink">
            Contact Email (Private)
          </label>
          <input
            id="sub-email"
            type="email"
            value={submitterContact}
            onChange={(e) => setSubmitterContact(e.target.value)}
            placeholder="you@nitrkl.ac.in"
            className="mt-1.5 w-full border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
          {errors.submitterContact && (
            <p className="mt-1 text-xs text-red">{errors.submitterContact}</p>
          )}
        </div>

        <div>
          <label htmlFor="sub-aff" className="block font-mono text-xs font-bold uppercase text-ink">
            Batch / Dept / Lab
          </label>
          <input
            id="sub-aff"
            type="text"
            value={submitterAffiliation}
            onChange={(e) => setSubmitterAffiliation(e.target.value)}
            placeholder="e.g., B.Tech ECE '27"
            className="mt-1.5 w-full border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
          {errors.submitterAffiliation && (
            <p className="mt-1 text-xs text-red">{errors.submitterAffiliation}</p>
          )}
        </div>
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-teal"
          />
          <span>
            I confirm this information is accurate and original/credited, and understand it
            will be stored as <strong>Unverified</strong> for ECE-RNC editorial review
            before appearing on the public website.
          </span>
        </label>
        {errors.consentChecked && (
          <p className="mt-1 text-xs text-red">{errors.consentChecked}</p>
        )}
      </div>

      {serverError && (
        <p className="border border-red bg-red/10 px-3 py-2 text-xs font-medium text-red">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 border-2 border-ink bg-theme-primary px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-theme-primary-fg shadow-[3px_3px_0_#2A1B18] transition hover:bg-theme-primary-dark disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Submitting..." : "Submit to Unverified Queue"}
      </button>
    </form>
  );
}
