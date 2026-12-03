"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authHeaders, useSession } from "@/lib/use-session";
import { AWARDS_YEAR, AWARD_QUESTIONS } from "@/lib/awards";

type Row = { id: number; email: string; answers: Record<string, string>; created_at: string };

function tally(rows: Row[], key: string) {
  const m = new Map<string, { label: string; n: number }>();
  for (const r of rows) {
    const raw = (r.answers[key] ?? "").trim();
    if (!raw) continue;
    const k = raw.toLowerCase().replace(/\s+/g, " ");
    const cur = m.get(k);
    if (cur) cur.n++; else m.set(k, { label: raw, n: 1 });
  }
  return [...m.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export default function AwardsResults() {
  const { ready, admin } = useSession();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"tally" | "all">("tally");

  useEffect(() => {
    if (!ready || !admin) return;
    (async () => {
      try {
        const res = await fetch("/api/awards/results", { headers: await authHeaders(), cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || "Could not load results.");
        setRows(json.rows);
      } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    })();
  }, [ready, admin]);

  const tallies = useMemo(() => (rows ? AWARD_QUESTIONS.map((q) => ({ q, t: tally(rows, q.key) })) : []), [rows]);

  function downloadCsv() {
    if (!rows) return;
    const head = ["Submitted", "Email", ...AWARD_QUESTIONS.map((q) => q.code)];
    const lines = [head.map(csvCell).join(","), ...rows.map((r) => [r.created_at, r.email, ...AWARD_QUESTIONS.map((q) => r.answers[q.key] ?? "")].map(csvCell).join(","))];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = `awards-${AWARDS_YEAR}.csv`; a.click();
  }

  if (!ready) return <p className="text-sm text-white/50">Loading…</p>;
  if (!admin) return <p className="text-sm text-white/70">Admins only. <Link href="/login?next=/awards/results" className="text-[#d12626] underline">Sign in</Link></p>;

  const tabBtn = (k: "tally" | "all", label: string) => (
    <button onClick={() => setTab(k)} className={`px-3 py-1.5 text-xs uppercase tracking-widest ${tab === k ? "bg-[#d12626] font-bold text-black" : "border border-white/20 text-white/70"}`}>{label}</button>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <img src="/awards-banner.png" alt="DropTheFire Music Awards" className="mb-3 w-full max-w-md" />
          <h1 className="text-2xl font-black uppercase sm:text-3xl">Results {AWARDS_YEAR}</h1>
          <p className="mt-1 text-xs text-white/50">{rows ? `${rows.length} submission${rows.length === 1 ? "" : "s"}` : "Loading…"}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard" className="border border-white/20 px-3 py-1.5 text-xs uppercase tracking-widest text-white/70 hover:text-white">Dashboard</Link>
          <button onClick={downloadCsv} disabled={!rows?.length} className="border border-[#d12626] px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-[#d12626] hover:bg-[#d12626] hover:text-black disabled:opacity-40">Download CSV</button>
        </div>
      </div>
      {err && <p className="text-sm text-red-400">{err}</p>}
      {rows && (
        <>
          <div className="flex gap-2">{tabBtn("tally", "By category")}{tabBtn("all", "All submissions")}</div>
          {tab === "tally" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {tallies.map(({ q, t }) => (
                <section key={q.key} className="border border-white/10 p-4">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-white/60">{q.label} <span className="text-[#d12626]">{q.code}</span></h2>
                  {t.length === 0 ? <p className="mt-3 text-xs text-white/40">No answers yet.</p> : (
                    <ol className="mt-3 space-y-1 text-sm">
                      {t.map((x) => <li key={x.label} className="flex justify-between gap-3"><span className="truncate">{x.label}</span><span className="text-white/50">{x.n}</span></li>)}
                    </ol>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border border-white/10">
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="text-white/50"><tr><th className="p-2">Email</th>{AWARD_QUESTIONS.map((q) => <th key={q.key} className="p-2">{q.code}</th>)}</tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.id} className="border-t border-white/10"><td className="p-2 text-white/70">{r.email}</td>{AWARD_QUESTIONS.map((q) => <td key={q.key} className="p-2">{r.answers[q.key]}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
