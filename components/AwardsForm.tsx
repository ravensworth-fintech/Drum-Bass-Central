"use client";
import { useState } from "react";
import { AWARDS_YEAR, AWARDS_CLOSES, AWARDS_CLOSES_LABEL, AWARD_QUESTIONS } from "@/lib/awards";

const field = "mt-2 w-full border border-white/20 bg-transparent px-3 py-2 text-white placeholder:text-white/30 focus:border-[#d12626] focus:outline-none";

export default function AwardsForm() {
  const [email, setEmail] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [website, setWebsite] = useState(""); // honeypot, left hidden
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const closed = Date.now() > Date.parse(AWARDS_CLOSES);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/awards/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, answers, website }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Something went wrong.");
      setDone(true);
    } catch (err) { setMsg(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  if (done) return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-black uppercase sm:text-3xl">Entry received</h1>
      <p className="mt-3 text-sm text-white/70">Thanks for voting in the DropTheFire Music Awards {AWARDS_YEAR}. Only 1 submission per email, so you are all set.</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <img src="/awards-banner.png" alt="DropTheFire Music Awards" className="w-full" />
      <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#d12626]">DropTheFire {AWARDS_YEAR}</p>
      <p className="mt-3 text-sm text-white/70">
        Welcome to the DropTheFire Music Awards {AWARDS_YEAR} edition! What started as an annual discussion amongst friends about their favorite Song of the Year has evolved into an official form #growingup
      </p>
      <div className="mt-4 border border-white/10 p-4 text-xs text-white/60">
        <p className="font-bold uppercase tracking-widest text-white/60">Rules</p>
        <p className="mt-2">These questions are open to all genres, colors, creeds, religions, genders, languages, etc. Unless otherwise specified the below questions pertain to only selections from {AWARDS_YEAR}.</p>
        <p className="mt-2">Only 1 submission per email, no revisions allowed. This form will close on {AWARDS_CLOSES_LABEL}.</p>
      </div>

      {closed ? <p className="mt-6 text-sm text-white/70">This form is closed.</p> : (
        <form onSubmit={submit} className="mt-6 space-y-6">
          <label className="block text-xs font-bold uppercase tracking-widest text-white/70">Email <span className="text-[#d12626]">*</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" className={field} />
          </label>
          {AWARD_QUESTIONS.map((q) => (
            <label key={q.key} className="block text-xs font-bold uppercase tracking-widest text-white/70">
              {q.label} - {q.code} {q.required && <span className="text-[#d12626]">*</span>}
              {q.hint && <span className="mt-1 block text-xs font-normal normal-case tracking-normal text-white/40">{q.hint}</span>}
              <input required={q.required} maxLength={300} value={answers[q.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })} placeholder="Your answer" className={field} />
            </label>
          ))}
          <input tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <p className="text-xs text-white/40">Privacy: your email is used only to enforce one entry per person and is never shared or sold.</p>
          <button disabled={busy} className="bg-[#d12626] px-5 py-2.5 text-sm font-bold uppercase text-black disabled:opacity-50">{busy ? "Submitting…" : "Submit"}</button>
          {msg && <p className="text-sm text-red-400">{msg}</p>}
        </form>
      )}
    </div>
  );
}
