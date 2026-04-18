import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = req.nextUrl.searchParams.get("status") ?? "pending";
  const supabase = createServiceClient();

  let query = supabase
    .from("allowance_claims")
    .select("id, claim_date, amount, status, submitted_at, drivers(full_name)")
    .order("submitted_at", { ascending: false });

  if (status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Query failed." }, { status: 500 });

  const claims = (data ?? []).map((c: any) => ({
    id: c.id,
    driver_name: c.drivers?.full_name ?? "Unknown",
    claim_date: c.claim_date,
    amount: c.amount,
    status: c.status,
    submitted_at: c.submitted_at,
  }));

  return NextResponse.json({ claims });
}
