import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";
import { buildPayrollRow } from "@/lib/payroll/calculate";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rawMonth = req.nextUrl.searchParams.get("month") ?? "";
  const month = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : new Date().toISOString().slice(0, 7);
  const monthStart = `${month}-01`;
  const monthEnd = `${month}-31`;

  const supabase = createServiceClient();

  const [{ data: config }, { data: drivers }, { data: otRows }, { data: claims }] = await Promise.all([
    supabase.from("payroll_config").select("*").eq("id", 1).single(),
    supabase.from("drivers").select("id, full_name").eq("status", "active"),
    supabase.from("attendance_with_ot").select("driver_id, ot_hours").gte("work_date", monthStart).lte("work_date", monthEnd),
    supabase.from("allowance_claims").select("driver_id, amount").eq("status", "approved").gte("claim_date", monthStart).lte("claim_date", monthEnd),
  ]);

  const otMap = new Map<string, number>();
  (otRows ?? []).forEach((r: any) => {
    otMap.set(r.driver_id, (otMap.get(r.driver_id) ?? 0) + (Number(r.ot_hours) || 0));
  });

  const allowanceMap = new Map<string, number>();
  (claims ?? []).forEach((c: any) => {
    allowanceMap.set(c.driver_id, (allowanceMap.get(c.driver_id) ?? 0) + (Number(c.amount) || 0));
  });

  const rows = (drivers ?? []).map((d: any) =>
    buildPayrollRow({
      driverId: d.id,
      driverName: d.full_name,
      monthlySalary: config?.monthly_salary ?? 0,
      workHoursPerDay: config?.work_hours_per_day ?? 9,
      otMultiplier: config?.ot_multiplier ?? 1.5,
      otHours: otMap.get(d.id) ?? 0,
      approvedAllowances: allowanceMap.get(d.id) ?? 0,
    })
  );

  return NextResponse.json({ rows });
}
