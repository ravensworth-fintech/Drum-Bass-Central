// Public: anyone with the link can submit. Writes with the service role, so the table itself stays locked.
import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase-admin";
import { AWARDS_YEAR, AWARDS_CLOSES, AWARD_QUESTIONS } from "@/lib/awards";

export const dynamic = "force-dynamic";
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return bad("Bad request.");
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields, people don't
  if (Date.now() > Date.parse(AWARDS_CLOSES)) return bad("This form is closed.", 403);

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return bad("Enter a valid email.");

  const answers: Record<string, string> = {};
  for (const q of AWARD_QUESTIONS) {
    const v = String(body.answers?.[q.key] ?? "").trim().slice(0, 300);
    if (q.required && !v) return bad(`${q.label} is required.`);
    answers[q.key] = v;
  }

  const { error } = await admin().from("awards_submissions").insert({ year: AWARDS_YEAR, email, answers });
  if (error) {
    if (error.code === "23505") return bad("That email has already submitted. Only 1 submission per email, no revisions.", 409);
    console.error("awards submit failed:", error.code, error.message, error.details, error.hint);
    // TEMPORARY while debugging: shows the real database error on the form. Remove the "[code] message" part once it works.
    return bad(`Could not save your entry. [${error.code ?? "no code"}] ${error.message}`, 500);
  }
  return NextResponse.json({ ok: true });
}
