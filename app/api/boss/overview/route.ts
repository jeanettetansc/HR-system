import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const today = new Date().toISOString().slice(0, 10);

  const [{ data: active }, { data: clockedIn }, { data: pending }, { data: pendingReg }] = await Promise.all([
    supabase.from("drivers").select("id, full_name").eq("status", "active"),
    supabase.from("attendance").select("driver_id").eq("work_date", today).not("clock_in_at", "is", null),
    supabase.from("allowance_claims").select("id", { count: "exact" }).eq("status", "pending"),
    supabase.from("drivers").select("id", { count: "exact" }).eq("status", "pending"),
  ]);

  const clockedIds = new Set((clockedIn ?? []).map((r) => r.driver_id));
  const notClockedIn = (active ?? []).filter((d) => !clockedIds.has(d.id));

  return NextResponse.json({
    totalActive: active?.length ?? 0,
    clockedInToday: clockedIn?.length ?? 0,
    pendingApprovals: pending?.length ?? 0,
    pendingRegistrations: pendingReg?.length ?? 0,
    notClockedIn,
  });
}
