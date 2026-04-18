"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface OverviewData {
  totalActive: number;
  clockedInToday: number;
  pendingApprovals: number;
  pendingRegistrations: number;
  notClockedIn: { id: string; full_name: string }[];
}

export default function BossOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/boss/overview")
      .then(async (res) => {
        if (res.status === 401) { router.push("/boss/login"); return; }
        setData(await res.json());
      });
  }, [router]);

  const today = format(new Date(), "EEEE, d MMMM yyyy");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Overview</h1>
        <p className="text-muted-foreground text-sm">{today}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Clocked In Today" value={data?.clockedInToday ?? "—"} sub={`of ${data?.totalActive ?? "—"} active`} color="green" />
        <StatCard label="Not Clocked In" value={data ? data.totalActive - data.clockedInToday : "—"} color="orange" />
        <StatCard label="Pending Claims" value={data?.pendingApprovals ?? "—"} href="/boss/allowances" color="yellow" />
        <StatCard label="Pending Signups" value={data?.pendingRegistrations ?? "—"} href="/boss/drivers" color="blue" />
      </div>

      {data && data.notClockedIn.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Not Clocked In Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.notClockedIn.map((d) => (
                <Badge key={d.id} variant="outline">{d.full_name}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, href, color }: { label: string; value: number | string; sub?: string; href?: string; color: string }) {
  const router = useRouter();
  const colorMap: Record<string, string> = { green: "text-green-600", orange: "text-orange-500", yellow: "text-yellow-600", blue: "text-blue-600" };
  return (
    <Card className={href ? "cursor-pointer hover:shadow-md transition-shadow" : ""} onClick={href ? () => router.push(href) : undefined}>
      <CardContent className="pt-5 pb-4">
        <p className={`text-3xl font-bold ${colorMap[color]}`}>{value}</p>
        <p className="text-sm font-medium mt-1">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}
