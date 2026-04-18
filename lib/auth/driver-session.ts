import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";

export interface DriverSessionData {
  driverId: string;
  driverName: string;
  icNumber: string;
}

const sessionOptions = {
  password: process.env.DRIVER_SESSION_SECRET!,
  cookieName: "driver_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 60 * 60 * 12, // 12 hours
  },
};

export async function getDriverSession(): Promise<IronSession<DriverSessionData>> {
  const cookieStore = await cookies();
  return getIronSession<DriverSessionData>(cookieStore, sessionOptions);
}
