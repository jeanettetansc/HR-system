import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rawMonth = req.nextUrl.searchParams.get("month") ?? "";
  const month = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : new Date().toISOString().slice(0, 7);
  const monthStart = `${month}-01`;
  const monthEnd = `${month}-31`;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("attendance_with_ot")
    .select("driver_id, work_date, clock_in_at, clock_out_at, ot_hours, drivers(full_name)")
    .gte("work_date", monthStart)
    .lte("work_date", monthEnd)
    .order("work_date", { ascending: false });

  if (error) return NextResponse.json({ error: "Query failed." }, { status: 500 });

  const rows = (data ?? []).map((r: any) => ({
    driver_name: r.drivers?.full_name ?? "Unknown",
    work_date: r.work_date,
    clock_in_at: r.clock_in_at,
    clock_out_at: r.clock_out_at,
    ot_hours: Number(r.ot_hours) || 0,
  }));

  return NextResponse.json({ rows });
}
