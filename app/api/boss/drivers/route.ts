import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("drivers")
    .select("id, full_name, ic_number, phone, status, created_at")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Query failed." }, { status: 500 });
  return NextResponse.json({ drivers: data });
}
