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

  const { claimDate } = await req.json();
  if (!claimDate) return NextResponse.json({ error: "Missing claim date." }, { status: 400 });

  const supabase = createServiceClient();

  // Fetch overnight rate from config
  const { data: config } = await supabase.from("payroll_config").select("overnight_rate").eq("id", 1).single();
  const amount = config?.overnight_rate ?? 0;

  const { error } = await supabase.from("allowance_claims").insert({
    driver_id: session.driverId,
    claim_date: claimDate,
    amount,
    status: "pending",
  });

  if (error) return NextResponse.json({ error: "Claim submission failed." }, { status: 500 });
  return NextResponse.json({ ok: true, amount });
}

export async function GET(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getIronSession<DriverSessionData>(req, res, SESSION_OPTIONS);
  if (!session.driverId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("allowance_claims")
    .select("id, claim_date, amount, status, submitted_at")
    .eq("driver_id", session.driverId)
    .order("claim_date", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to fetch claims." }, { status: 500 });
  return NextResponse.json({ claims: data });
}
