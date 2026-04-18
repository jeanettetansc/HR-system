import { NextRequest, NextResponse } from "next/server";
import { getBossFromRequest } from "@/lib/auth/boss-session";
import { createServiceClient } from "@/lib/auth/supabase";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const boss = await getBossFromRequest(req);
  if (!boss) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { status } = await req.json();
  if (!["active", "suspended", "pending"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const { id } = await params;
  const supabase = createServiceClient();
  const { error } = await supabase.from("drivers").update({ status }).eq("id", id);
  if (error) return NextResponse.json({ error: "Update failed." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
