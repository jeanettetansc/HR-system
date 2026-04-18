import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { DriverSessionData } from "@/lib/auth/driver-session";
import { createServiceClient } from "@/lib/auth/supabase";

const SESSION_OPTIONS = {
  password: process.env.DRIVER_SESSION_SECRET!,
  cookieName: "driver_session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true },
};

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<DriverSessionData>(req, res, SESSION_OPTIONS);
  if (!session.driverId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { lat, lng } = await req.json();
  const supabase = createServiceClient();

  // Get work hours config
  const { data: config } = await supabase.from("payroll_config").select("work_hours_per_day").eq("id", 1).single();
  const workHoursSnap = config?.work_hours_per_day ?? 9;

  const today = new Date().toISOString().slice(0, 10);

  // Upsert — if already clocked in today, just update (handles edge cases)
  const { error } = await supabase.from("attendance").upsert(
    {
      driver_id: session.driverId,
      work_date: today,
      clock_in_at: new Date().toISOString(),
      clock_in_lat: lat ?? null,
      clock_in_lng: lng ?? null,
      work_hours_per_day_snap: workHoursSnap,
    },
    { onConflict: "driver_id,work_date" }
  );

  if (error) return NextResponse.json({ error: "Clock-in failed." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
