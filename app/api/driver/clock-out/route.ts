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
  const today = new Date().toISOString().slice(0, 10);

  const { error } = await supabase
    .from("attendance")
    .update({
      clock_out_at: new Date().toISOString(),
      clock_out_lat: lat ?? null,
      clock_out_lng: lng ?? null,
    })
    .eq("driver_id", session.driverId)
    .eq("work_date", today);

  if (error) return NextResponse.json({ error: "Clock-out failed." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
