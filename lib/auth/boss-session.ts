import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

export async function getBossFromRequest(req: NextRequest): Promise<{ userId: string } | null> {
  // Supabase Auth stores the session in cookies; we use the anon client to verify
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          // Forward cookies so Supabase can read the session
          Cookie: req.headers.get("cookie") ?? "",
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return { userId: user.id };
}
