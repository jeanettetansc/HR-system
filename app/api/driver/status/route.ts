import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { DriverSessionData } from "@/lib/auth/driver-session";
import { createServiceClient } from "@/lib/auth/supabase";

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
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 7) + "-01";

  // Today's attendance
  const { data: todayAttendance } = await supabase
    .from("attendance")
    .select("clock_in_at, clock_out_at")
    .eq("driver_id", session.driverId)
    .eq("work_date", today)
    .single();

  // Monthly summary from view
  const { data: monthRows } = await supabase
    .from("attendance_with_ot")
    .select("work_date, ot_hours")
    .eq("driver_id", session.driverId)
    .gte("work_date", monthStart)
    .lte("work_date", today);

  const { data: pendingClaims } = await supabase
    .from("allowance_claims")
    .select("id", { count: "exact" })
    .eq("driver_id", session.driverId)
    .eq("status", "pending");

  const daysWorked = (monthRows ?? []).length;
  const otHours = (monthRows ?? []).reduce((sum, r) => sum + (Number(r.ot_hours) || 0), 0);

  return NextResponse.json({
    driverName: session.driverName,
    attendance: todayAttendance
      ? {
          clockedIn: !!todayAttendance.clock_in_at,
          clockedOut: !!todayAttendance.clock_out_at,
          clockInAt: todayAttendance.clock_in_at,
          clockOutAt: todayAttendance.clock_out_at,
        }
      : { clockedIn: false, clockedOut: false, clockInAt: null, clockOutAt: null },
    summary: {
      daysWorked,
      otHours,
      pendingClaims: pendingClaims?.length ?? 0,
    },
  });
}
