"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface AttendanceStatus {
  clockedIn: boolean;
  clockedOut: boolean;
  clockInAt: string | null;
  clockOutAt: string | null;
}

interface MonthlySummary {
  daysWorked: number;
  otHours: number;
  pendingClaims: number;
}

export default function DriverHomePage() {
  const router = useRouter();
  const [driverName, setDriverName] = useState("");
  const [attendance, setAttendance] = useState<AttendanceStatus | null>(null);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchStatus = useCallback(async () => {
    const res = await fetch("/api/driver/status");
    if (res.status === 401) { router.push("/login"); return; }
    const data = await res.json();
    setDriverName(data.driverName ?? "");
    setAttendance(data.attendance);
    setSummary(data.summary);
  }, [router]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  async function getGps(): Promise<{ lat: number | null; lng: number | null }> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve({ lat: null, lng: null }); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve({ lat: null, lng: null }),
        { timeout: 8000 }
      );
    });
  }

  async function handleClockIn() {
    setLoading(true); setMessage("");
    const { lat, lng } = await getGps();
    const res = await fetch("/api/driver/clock-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    });
    setLoading(false);
    if (res.ok) { setMessage("Clocked in successfully!"); fetchStatus(); }
    else setMessage("Clock-in failed. Try again.");
  }

  async function handleClockOut() {
    setLoading(true); setMessage("");
    const { lat, lng } = await getGps();
    const res = await fetch("/api/driver/clock-out", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    });
    setLoading(false);
    if (res.ok) { setMessage("Clocked out successfully!"); fetchStatus(); }
    else setMessage("Clock-out failed. Try again.");
  }

  async function handleLogout() {
    await fetch("/api/driver/logout", { method: "POST" });
    router.push("/login");
  }

  const today = format(new Date(), "EEEE, d MMM yyyy");
  const isWorking = attendance?.clockedIn && !attendance?.clockedOut;

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <p className="text-sm text-muted-foreground">{today}</p>
          <h1 className="text-xl font-bold">Hi, {driverName || "Driver"} 👋</h1>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>Logout</Button>
      </div>

      {/* Clock Status Card */}
      <Card className={isWorking ? "border-green-500 border-2" : ""}>
        <CardContent className="pt-6 pb-6 text-center space-y-4">
          <div className="space-y-1">
            {attendance?.clockedIn ? (
              <>
                <Badge variant={isWorking ? "default" : "secondary"}>
                  {isWorking ? "ON DUTY" : "DONE FOR TODAY"}
                </Badge>
                <p className="text-sm text-muted-foreground mt-1">
                  In: {attendance.clockInAt ? format(new Date(attendance.clockInAt), "hh:mm a") : "—"}
                  {attendance.clockOutAt ? ` · Out: ${format(new Date(attendance.clockOutAt), "hh:mm a")}` : ""}
                </p>
              </>
            ) : (
              <Badge variant="outline">NOT YET CLOCKED IN</Badge>
            )}
          </div>

          {/* Main action button */}
          {!attendance?.clockedIn && (
            <Button size="lg" className="w-full h-16 text-lg bg-green-600 hover:bg-green-700" onClick={handleClockIn} disabled={loading}>
              {loading ? "Getting location…" : "🟢 Clock In"}
            </Button>
          )}
          {isWorking && (
            <Button size="lg" variant="destructive" className="w-full h-16 text-lg" onClick={handleClockOut} disabled={loading}>
              {loading ? "Getting location…" : "🔴 Clock Out"}
            </Button>
          )}
          {attendance?.clockedOut && (
            <p className="text-sm text-muted-foreground">You have clocked out for today. See you tomorrow!</p>
          )}

          {message && <p className={`text-sm font-medium ${message.includes("failed") ? "text-red-600" : "text-green-600"}`}>{message}</p>}
        </CardContent>
      </Card>

      {/* Monthly Summary */}
      {summary && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold">{summary.daysWorked}</p>
                <p className="text-xs text-muted-foreground">Days Worked</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.otHours.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">OT Hours</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.pendingClaims}</p>
                <p className="text-xs text-muted-foreground">Pending Claims</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-16 flex-col gap-1" onClick={() => router.push("/driver/allowances")}>
          <span className="text-xl">🏨</span>
          <span className="text-xs">Allowances</span>
        </Button>
        <Button variant="outline" className="h-16 flex-col gap-1" onClick={() => router.push("/driver/payslip")}>
          <span className="text-xl">💰</span>
          <span className="text-xs">My Payslip</span>
        </Button>
      </div>
    </div>
  );
}
