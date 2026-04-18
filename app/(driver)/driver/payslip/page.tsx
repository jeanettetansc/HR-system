"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface Payslip {
  month: string;
  baseSalary: number;
  otHours: number;
  otPay: number;
  allowances: number;
  total: number;
}

export default function PayslipPage() {
  const router = useRouter();
  const [payslip, setPayslip] = useState<Payslip | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/driver/payslip")
      .then(async (res) => {
        if (res.status === 401) { router.push("/login"); return; }
        const data = await res.json();
        setPayslip(data.payslip);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="flex justify-center items-center min-h-screen text-muted-foreground">Loading…</div>;

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="flex items-center gap-2 pt-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/driver")}>← Back</Button>
        <h1 className="text-xl font-bold">My Payslip</h1>
      </div>

      {payslip ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-base">{payslip.month}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="divide-y">
              <PayRow label="Base Salary" value={payslip.baseSalary} />
              <PayRow label={`Overtime (${payslip.otHours.toFixed(2)} hrs)`} value={payslip.otPay} />
              <PayRow label="Overnight Allowances" value={payslip.allowances} />
            </div>
            <div className="border-t-2 pt-3 flex justify-between font-bold text-lg">
              <span>TOTAL</span>
              <span>RM {payslip.total.toFixed(2)}</span>
            </div>
            <p className="text-xs text-center text-muted-foreground mt-2">Pending allowance claims are not included until approved.</p>
          </CardContent>
        </Card>
      ) : (
        <p className="text-center text-muted-foreground py-8">No payslip data available yet.</p>
      )}
    </div>
  );
}

function PayRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">RM {value.toFixed(2)}</span>
    </div>
  );
}
