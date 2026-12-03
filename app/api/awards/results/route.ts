// Admin only: returns every submission for the current awards year.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { AWARDS_YEAR } from "@/lib/awards";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const a = await requireAdmin(req);
  if (!a.ok) return NextResponse.json({ ok: false, error: a.error }, { status: a.status });
  const { data, error } = await a.sb.from("awards_submissions").select("id,email,answers,created_at")
    .eq("year", AWARDS_YEAR).order("created_at", { ascending: false }).limit(5000);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, rows: data });
}
