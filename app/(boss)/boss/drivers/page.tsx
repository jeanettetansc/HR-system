"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

interface Driver {
  id: string;
  full_name: string;
  ic_number: string;
  phone: string | null;
  status: string;
  created_at: string;
}

export default function DriversPage() {
  const router = useRouter();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [search, setSearch] = useState("");

  async function fetchDrivers() {
    const res = await fetch("/api/boss/drivers");
    if (res.status === 401) { router.push("/boss/login"); return; }
    const data = await res.json();
    setDrivers(data.drivers ?? []);
  }

  useEffect(() => { fetchDrivers(); }, []);

  async function handleStatus(id: string, status: "active" | "suspended" | "pending") {
    await fetch(`/api/boss/drivers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchDrivers();
  }

  const filtered = drivers.filter(
    (d) => d.full_name.toLowerCase().includes(search.toLowerCase()) || d.ic_number.includes(search)
  );

  const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    pending: "secondary",
    suspended: "destructive",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Drivers</h1>
        <Badge variant="outline">{drivers.filter((d) => d.status === "pending").length} pending</Badge>
      </div>
      <Input placeholder="Search by name or IC…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>IC Number</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No drivers found.</TableCell></TableRow>
              )}
              {filtered.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.full_name}</TableCell>
                  <TableCell className="font-mono text-sm">{d.ic_number}</TableCell>
                  <TableCell>{d.phone ?? "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(d.created_at), "d MMM yyyy")}</TableCell>
                  <TableCell><Badge variant={STATUS_BADGE[d.status] ?? "outline"}>{d.status}</Badge></TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {d.status === "pending" && (
                        <Button size="sm" onClick={() => handleStatus(d.id, "active")}>Approve</Button>
                      )}
                      {d.status === "active" && (
                        <Button size="sm" variant="outline" onClick={() => handleStatus(d.id, "suspended")}>Suspend</Button>
                      )}
                      {d.status === "suspended" && (
                        <Button size="sm" variant="outline" onClick={() => handleStatus(d.id, "active")}>Reinstate</Button>
                      )}
                    </div>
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
