import { NextResponse } from "next/server";
import { currentUser, isAdminEmail } from "@/lib/auth";
import { q } from "@/lib/db";

const QUERIES: Record<string, string> = {
  users: `select p.created_at, p.first_name, p.last_name, p.email, p.age_range, p.gender, p.ref, p.lang, p.consent_at, p.last_login_at,
            (select count(*) from checkins k where k.profile_id = p.id) as checkins,
            (select count(*) from enrollments e where e.profile_id = p.id) as challenges_joined,
            (select count(*) from enrollments e where e.profile_id = p.id and e.completed_at is not null) as challenges_completed
          from profiles p order by p.created_at`,
  checkins: `select k.created_at, k.day, s.name as studio, k.discipline, c.title_de as challenge, b.name as brand, k.first_time, p.email, p.age_range, p.gender
             from checkins k join studios s on s.id = k.studio_id join challenges c on c.id = k.challenge_id
             join brands b on b.id = c.brand_id join profiles p on p.id = k.profile_id order by k.created_at`,
  enrollments: `select e.joined_at, e.completed_at, c.title_de as challenge, b.name as brand, e.voucher_code, p.email, p.first_name, p.last_name
                from enrollments e join challenges c on c.id = e.challenge_id join brands b on b.id = c.brand_id
                join profiles p on p.id = e.profile_id order by e.joined_at`,
};

function cell(v: unknown) {
  if (v === null || v === undefined) return "";
  const s = v instanceof Date ? v.toISOString() : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(_req: Request, ctx: RouteContext<"/admin/export/[kind]">) {
  const u = await currentUser();
  if (!u || !isAdminEmail(u.email)) return new NextResponse("Forbidden", { status: 403 });
  const { kind } = await ctx.params;
  const sql = QUERIES[kind];
  if (!sql) return new NextResponse("Not found", { status: 404 });
  const rows = await q(sql);
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const csv = "﻿" + [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="circuit-${kind}-${date}.csv"`,
    },
  });
}
