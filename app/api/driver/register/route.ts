import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServiceClient } from "@/lib/auth/supabase";

export async function POST(req: NextRequest) {
  const { fullName, icNumber, phone, pin } = await req.json();

  if (!fullName || !icNumber || !pin) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (String(pin).length < 4) {
    return NextResponse.json({ error: "PIN must be at least 4 digits." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const pinHash = await bcrypt.hash(String(pin), 10);

  const { error } = await supabase.from("drivers").insert({
    full_name: fullName,
    ic_number: icNumber.replace(/\s/g, ""),
    phone: phone ?? null,
    pin_hash: pinHash,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "IC number already registered." }, { status: 409 });
    }
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
