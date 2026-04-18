import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getIronSession } from "iron-session";
import { DriverSessionData } from "@/lib/auth/driver-session";
import { createServiceClient } from "@/lib/auth/supabase";

const SESSION_OPTIONS = {
  password: process.env.DRIVER_SESSION_SECRET!,
  cookieName: "driver_session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true, maxAge: 60 * 60 * 12 },
};

export async function POST(req: NextRequest) {
  const { icNumber, pin } = await req.json();
  if (!icNumber || !pin) {
    return NextResponse.json({ error: "Missing credentials." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: driver } = await supabase
    .from("drivers")
    .select("id, full_name, ic_number, pin_hash, status")
    .eq("ic_number", icNumber.replace(/\s/g, ""))
    .single();

  // Always run bcrypt compare to prevent timing-based enumeration.
  // Use a dummy hash if driver not found so timing is consistent.
  const DUMMY_HASH = "$2a$10$abcdefghijklmnopqrstuvuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu";
  const hashToCompare = driver?.pin_hash ?? DUMMY_HASH;
  const valid = await bcrypt.compare(String(pin), hashToCompare);

  if (!driver || !valid) {
    return NextResponse.json({ error: "Invalid IC number or PIN." }, { status: 401 });
  }
  if (driver.status === "pending") {
    return NextResponse.json({ error: "Your account is pending approval." }, { status: 403 });
  }
  if (driver.status === "suspended") {
    return NextResponse.json({ error: "Your account has been suspended." }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<DriverSessionData>(req, res, SESSION_OPTIONS);
  session.driverId = driver.id;
  session.driverName = driver.full_name;
  session.icNumber = driver.ic_number;
  await session.save();
  return res;
}
