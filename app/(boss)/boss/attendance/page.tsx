"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface AttRow {
  driver_name: string;
  work_date: string;
  clock_in_at: string | null;
  clock_out_at: string | null;
  ot_hours: number;
}

export default function AttendancePage() {
  const router = useRouter();
  const [rows, setRows] = useState<AttRow[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`/api/boss/attendance?month=${month}`)
      .then(async (res) => {
        if (res.status === 401) { router.push("/boss/login"); return; }
        const data = await res.json();
        setRows(data.rows ?? []);
      });
  }, [month, router]);

  const filtered = rows.filter((r) => r.driver_name.toLowerCase().includes(search.toLowerCase()));

  function fmt(ts: string | null) {
    if (!ts) return "—";
    return format(new Date(ts), "hh:mm a");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Attendance</h1>
      <div className="flex gap-3 flex-wrap">
        <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44" />
        <Input placeholder="Search driver…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-52" />
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>OT Hours</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No records found.</TableCell></TableRow>
              )}
              {filtered.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{r.driver_name}</TableCell>
                  <TableCell>{format(new Date(r.work_date), "d MMM yyyy")}</TableCell>
                  <TableCell>{fmt(r.clock_in_at)}</TableCell>
                  <TableCell>{fmt(r.clock_out_at)}</TableCell>
                  <TableCell>{r.ot_hours > 0 ? r.ot_hours.toFixed(2) : "—"}</TableCell>
                  <TableCell>
                    {r.clock_in_at && r.clock_out_at ? (
                      <Badge variant="default">Complete</Badge>
                    ) : r.clock_in_at ? (
                      <Badge variant="secondary">In Progress</Badge>
                    ) : (
                      <Badge variant="outline">Absent</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
