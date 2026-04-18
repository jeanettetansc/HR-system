import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { DriverSessionData } from "@/lib/auth/driver-session";
import { createServiceClient } from "@/lib/auth/supabase";
import { buildPayrollRow } from "@/lib/payroll/calculate";
import { format } from "date-fns";

const SESSION_OPTIONS = {
  password: process.env.DRIVER_SESSION_SECRET!,
  cookieName: "driver_session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true },
};

export async function GET(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getIronSession<DriverSessionData>(req, res, SESSION_OPTIONS);
  if (!session.driverId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const today = new Date();
  const monthStart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`;
  const monthEnd = today.toISOString().slice(0, 10);

  const [{ data: config }, { data: otRows }, { data: claims }] = await Promise.all([
    supabase.from("payroll_config").select("*").eq("id", 1).single(),
    supabase.from("attendance_with_ot").select("ot_hours").eq("driver_id", session.driverId).gte("work_date", monthStart).lte("work_date", monthEnd),
    supabase.from("allowance_claims").select("amount").eq("driver_id", session.driverId).eq("status", "approved").gte("claim_date", monthStart).lte("claim_date", monthEnd),
  ]);

  const totalOtHours = (otRows ?? []).reduce((s, r) => s + (Number(r.ot_hours) || 0), 0);
  const totalAllowances = (claims ?? []).reduce((s, r) => s + (Number(r.amount) || 0), 0);

  const row = buildPayrollRow({
    driverId: session.driverId,
    driverName: session.driverName,
    monthlySalary: config?.monthly_salary ?? 0,
    workHoursPerDay: config?.work_hours_per_day ?? 9,
    otMultiplier: config?.ot_multiplier ?? 1.5,
    otHours: totalOtHours,
    approvedAllowances: totalAllowances,
  });

  return NextResponse.json({
    payslip: {
      month: format(today, "MMMM yyyy"),
      baseSalary: row.baseSalary,
      otHours: row.otHours,
      otPay: row.otPay,
      allowances: row.allowances,
      total: row.total,
    },
  });
}
