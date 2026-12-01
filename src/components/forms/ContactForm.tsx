"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { contactSchema } from "@/lib/validation/forms";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = contactSchema.safeParse({ name, email, subject, message });
    if (!res.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of res.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSent(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  if (sent) {
    return (
      <div className=" border-2 border-ink bg-warm-white p-8 text-center shadow-[5px_5px_0_#2A1B18]">
        <CheckCircle2 className="mx-auto h-10 w-10 text-red" />
        <h2 className="mt-3 font-serif text-2xl text-ink">Message Sent!</h2>
        <p className="mt-2 text-sm text-muted">
          The Ec-ho Pulse editorial team will get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 border border-ink bg-paper px-4 py-2 font-mono text-xs font-bold uppercase text-ink"
        >
          Send Another Note
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 border-2 border-ink bg-warm-white p-6 shadow-[5px_5px_0_#2A1B18]"
    >
      <div>
        <label htmlFor="contact-name" className="block font-mono text-xs font-bold uppercase text-ink">
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.name && <p className="mt-1 text-xs text-red">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="contact-email" className="block font-mono text-xs font-bold uppercase text-ink">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.email && <p className="mt-1 text-xs text-red">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="contact-subject" className="block font-mono text-xs font-bold uppercase text-ink">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Correction request, feedback, alumni note..."
          className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.subject && <p className="mt-1 text-xs text-red">{errors.subject}</p>}
      </div>

      <div>
        <label htmlFor="contact-message" className="block font-mono text-xs font-bold uppercase text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink"
        />
        {errors.message && <p className="mt-1 text-xs text-red">{errors.message}</p>}
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 border-2 border-ink bg-red px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-white shadow-[3px_3px_0_#2A1B18] hover:bg-dark-red"
      >
        <Mail className="h-4 w-4" />
        Send Message
      </button>
    </form>
  );
}
