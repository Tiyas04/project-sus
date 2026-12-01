import type { LeadershipMessage } from "@/types/editorial";

export function LeadershipMessages({ messages }: { messages: LeadershipMessage[] }) {
  if (messages.length === 0) {
    return null;
  }
  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-teal">
            LEADERSHIP &amp; PERSPECTIVES // OFFICIAL DESK NOTES
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
            From the HOD&apos;s Desk, Faculty Advisor &amp; Alumni
          </h2>
        </div>
        <span className="border-2 border-ink bg-mustard px-3 py-1 font-mono text-[11px] font-bold uppercase text-ink shadow-[2px_2px_0_#2A1B18]">
          DEPT. OF ECE · NIT ROURKELA
        </span>
      </div>

      {/* Featured HOD Letterhead + Two Companion Notes */}
      <div className="grid gap-6 lg:grid-cols-12">
        {messages.map((msg, idx) => {
          const isLead = idx === 0;
          return (
            <article
              key={msg.id}
              className={`flex flex-col justify-between border-2 border-ink shadow-[5px_5px_0_#2A1B18] ${
                isLead ? "bg-paper lg:col-span-6" : "bg-warm-white lg:col-span-3"
              }`}
            >
              <div>
                <div
                  className="h-2 w-full border-b-2 border-ink"
                  style={{ backgroundColor: msg.accentColor }}
                />
                <div className="space-y-4 p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-2 border-b border-ink/25 pb-3">
                    <span
                      className="border border-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-warm-white"
                      style={{ backgroundColor: msg.accentColor }}
                    >
                      {msg.stamp}
                    </span>
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink font-mono text-xs font-bold text-warm-white"
                      style={{ backgroundColor: msg.accentColor }}
                    >
                      {msg.initials}
                    </div>
                  </div>

                  <h3
                    className={`font-serif leading-tight text-ink ${
                      isLead ? "text-2xl sm:text-3xl" : "text-xl"
                    }`}
                  >
                    &ldquo;{msg.headline}&rdquo;
                  </h3>

                  <p className="text-sm leading-relaxed text-ink/90">{msg.message}</p>
                </div>
              </div>

              <footer className="border-t border-rule px-6 py-4 sm:px-7">
                <p
                  className="font-serif text-base italic"
                  style={{ color: msg.accentColor }}
                >
                  — {msg.signoff}
                </p>
                <p className="mt-1 font-serif text-lg text-ink">{msg.personName}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  {msg.designation}
                </p>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
