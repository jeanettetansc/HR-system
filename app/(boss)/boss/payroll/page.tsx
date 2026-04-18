"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PayrollRow {
  driverId: string;
  driverName: string;
  baseSalary: number;
  otHours: number;
  otPay: number;
  allowances: number;
  total: number;
}

export default function PayrollPage() {
  const router = useRouter();
  const [rows, setRows] = useState<PayrollRow[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetch(`/api/boss/payroll?month=${month}`)
      .then(async (res) => {
        if (res.status === 401) { router.push("/boss/login"); return; }
        const data = await res.json();
        setRows(data.rows ?? []);
      });
  }, [month, router]);

  async function handleExportCsv() {
    setExporting(true);
    const res = await fetch(`/api/boss/payroll/export?month=${month}&format=csv`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `payroll-${month}.csv`; a.click();
    setExporting(false);
  }

  async function handleExportPdf() {
    setExporting(true);
    const res = await fetch(`/api/boss/payroll/export?month=${month}&format=pdf`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `payslips-${month}.pdf`; a.click();
    setExporting(false);
  }

  const totals = rows.reduce(
    (acc, r) => ({ baseSalary: acc.baseSalary + r.baseSalary, otPay: acc.otPay + r.otPay, allowances: acc.allowances + r.allowances, total: acc.total + r.total }),
    { baseSalary: 0, otPay: 0, allowances: 0, total: 0 }
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Payroll</h1>
        <div className="flex gap-2 flex-wrap">
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44" />
          <Button variant="outline" onClick={handleExportCsv} disabled={exporting}>Export CSV</Button>
          <Button variant="outline" onClick={handleExportPdf} disabled={exporting}>PDF Payslips</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead className="text-right">Base (RM)</TableHead>
                <TableHead className="text-right">OT Hrs</TableHead>
                <TableHead className="text-right">OT Pay (RM)</TableHead>
                <TableHead className="text-right">Allowances (RM)</TableHead>
                <TableHead className="text-right font-bold">Total (RM)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No data for this month.</TableCell></TableRow>
              )}
              {rows.map((r) => (
                <TableRow key={r.driverId}>
                  <TableCell className="font-medium">{r.driverName}</TableCell>
                  <TableCell className="text-right">{r.baseSalary.toFixed(2)}</TableCell>
                  <TableCell className="text-right">{r.otHours > 0 ? r.otHours.toFixed(2) : "—"}</TableCell>
                  <TableCell className="text-right">{r.otPay > 0 ? r.otPay.toFixed(2) : "—"}</TableCell>
                  <TableCell className="text-right">{r.allowances > 0 ? r.allowances.toFixed(2) : "—"}</TableCell>
                  <TableCell className="text-right font-bold">{r.total.toFixed(2)}</TableCell>
                </TableRow>
              ))}
              {rows.length > 0 && (
                <TableRow className="bg-muted/50 font-bold">
                  <TableCell>TOTAL ({rows.length} drivers)</TableCell>
                  <TableCell className="text-right">{totals.baseSalary.toFixed(2)}</TableCell>
                  <TableCell />
                  <TableCell className="text-right">{totals.otPay.toFixed(2)}</TableCell>
                  <TableCell className="text-right">{totals.allowances.toFixed(2)}</TableCell>
                  <TableCell className="text-right">{totals.total.toFixed(2)}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
