"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

interface Claim {
  id: string;
  claim_date: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  submitted_at: string;
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  approved: "default",
  pending: "secondary",
  rejected: "destructive",
};

export default function AllowancesPage() {
  const router = useRouter();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [claimDate, setClaimDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function fetchClaims() {
    const res = await fetch("/api/driver/allowances");
    if (res.status === 401) { router.push("/login"); return; }
    const data = await res.json();
    setClaims(data.claims ?? []);
  }

  useEffect(() => { fetchClaims(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMessage("");
    const res = await fetch("/api/driver/allowances", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimDate }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setMessage(`Claim for RM ${data.amount?.toFixed(2)} submitted!`);
      fetchClaims();
    } else {
      setMessage(data.error ?? "Submission failed.");
    }
  }

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="flex items-center gap-2 pt-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/driver")}>← Back</Button>
        <h1 className="text-xl font-bold">Overnight Claims</h1>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Submit New Claim</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Date of overnight stay</Label>
              <Input type="date" value={claimDate} onChange={(e) => setClaimDate(e.target.value)} required />
            </div>
            {message && (
              <p className={`text-sm font-medium ${message.includes("failed") || message.includes("error") ? "text-red-600" : "text-green-600"}`}>
                {message}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting…" : "Submit Claim"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="font-semibold text-sm text-muted-foreground">Past Claims</h2>
        {claims.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No claims yet.</p>}
        {claims.map((claim) => (
          <Card key={claim.id}>
            <CardContent className="py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{format(new Date(claim.claim_date), "d MMM yyyy")}</p>
                <p className="text-sm text-muted-foreground">RM {Number(claim.amount).toFixed(2)}</p>
              </div>
              <Badge variant={STATUS_VARIANT[claim.status] ?? "secondary"}>
                {claim.status.toUpperCase()}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
