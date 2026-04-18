import { jsPDF } from "jspdf";
import { PayrollRow } from "./calculate";

export function generatePayslipPdf(rows: PayrollRow[], month: string): ArrayBuffer {
  const doc = new jsPDF();
  const pageH = doc.internal.pageSize.getHeight();

  rows.forEach((row, idx) => {
    if (idx > 0) doc.addPage();

    // Header
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("PAYSLIP", 105, 20, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Month: ${month}`, 20, 35);
    doc.text(`Driver: ${row.driverName}`, 20, 44);

    // Divider
    doc.setLineWidth(0.3);
    doc.line(20, 50, 190, 50);

    // Line items
    const items: [string, string][] = [
      ["Base Salary", `RM ${row.baseSalary.toFixed(2)}`],
      [`Overtime (${row.otHours.toFixed(2)} hrs)`, `RM ${row.otPay.toFixed(2)}`],
      ["Overnight Allowances", `RM ${row.allowances.toFixed(2)}`],
    ];

    let y = 62;
    doc.setFontSize(11);
    items.forEach(([label, value]) => {
      doc.text(label, 25, y);
      doc.text(value, 170, y, { align: "right" });
      y += 10;
    });

    // Total
    doc.line(20, y, 190, y);
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL", 25, y);
    doc.text(`RM ${row.total.toFixed(2)}`, 170, y, { align: "right" });

    // Footer
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text("This is a computer-generated payslip.", 105, pageH - 15, { align: "center" });
  });

  return doc.output("arraybuffer") as ArrayBuffer;
}
