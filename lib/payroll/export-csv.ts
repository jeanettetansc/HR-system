import Papa from "papaparse";
import { PayrollRow } from "./calculate";

export function generatePayrollCsv(rows: PayrollRow[], month: string): string {
  const data = rows.map((r) => ({
    "Driver Name": r.driverName,
    "Base Salary (RM)": r.baseSalary.toFixed(2),
    "OT Hours": r.otHours.toFixed(2),
    "OT Pay (RM)": r.otPay.toFixed(2),
    "Allowances (RM)": r.allowances.toFixed(2),
    "Total Pay (RM)": r.total.toFixed(2),
    Month: month,
  }));
  return Papa.unparse(data);
}
