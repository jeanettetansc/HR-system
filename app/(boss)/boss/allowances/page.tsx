"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";

interface Claim {
  id: string;
  driver_name: string;
  claim_date: string;
  amount: number;
  status: string;
  submitted_at: string;
}

export default function AllowancesApprovalPage() {
  const router = useRouter();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  async function fetchClaims() {
    const res = await fetch(`/api/boss/allowances?status=${filter}`);
    if (res.status === 401) { router.push("/boss/login"); return; }
    const data = await res.json();
    setClaims(data.claims ?? []);
  }

  useEffect(() => { fetchClaims(); }, [filter]);

  async function handleAction(id: string, action: "approved" | "rejected") {
    await fetch(`/api/boss/allowances/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: action }),
    });
    fetchClaims();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Allowance Approvals</h1>
        <div className="flex gap-2">
          <Button variant={filter === "pending" ? "default" : "outline"} size="sm" onClick={() => setFilter("pending")}>Pending</Button>
          <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>All</Button>
        </div>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {claims.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No claims.</TableCell></TableRow>
              )}
              {claims.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.driver_name}</TableCell>
                  <TableCell>{format(new Date(c.claim_date), "d MMM yyyy")}</TableCell>
                  <TableCell>RM {Number(c.amount).toFixed(2)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(c.submitted_at), "d MMM, hh:mm a")}</TableCell>
                  <TableCell>
                    <Badge variant={c.status === "approved" ? "default" : c.status === "rejected" ? "destructive" : "secondary"}>
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {c.status === "pending" && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleAction(c.id, "approved")}>Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleAction(c.id, "rejected")}>Reject</Button>
                      </div>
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
