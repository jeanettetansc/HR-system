import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function GET(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const { data } = await supabase.from("payroll_config").select("*").eq("id", 1).single();
  return NextResponse.json({ config: data });
}

export async function PUT(req: NextRequest) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { monthly_salary, overnight_rate, work_hours_per_day, ot_multiplier } = await req.json();
  const supabase = createServiceClient();

  const { error } = await supabase
    .from("payroll_config")
    .update({ monthly_salary, overnight_rate, work_hours_per_day, ot_multiplier })
    .eq("id", 1);

  if (error) return NextResponse.json({ error: "Update failed." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
