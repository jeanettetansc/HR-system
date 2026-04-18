import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { DriverSessionData } from "@/lib/auth/driver-session";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /driver/* routes with iron-session
  if (pathname.startsWith("/driver")) {
    const res = NextResponse.next();
    const session = await getIronSession<DriverSessionData>(req, res, {
      password: process.env.DRIVER_SESSION_SECRET!,
      cookieName: "driver_session",
    });
    if (!session.driverId) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/driver/:path*"],
};
