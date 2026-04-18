export interface PayrollRow {
  driverId: string;
  driverName: string;
  baseSalary: number;
  otHours: number;
  otPay: number;
  allowances: number;
  total: number;
}

export function calcOtPay(
  monthlySalary: number,
  workHoursPerDay: number,
  otMultiplier: number,
  otHours: number
): number {
  // Malaysian Labour Law: hourly rate = monthly_salary / (26 × hours_per_day)
  const hourlyRate = monthlySalary / (26 * workHoursPerDay);
  return Math.round(hourlyRate * otMultiplier * otHours * 100) / 100;
}

export function buildPayrollRow(params: {
  driverId: string;
  driverName: string;
  monthlySalary: number;
  workHoursPerDay: number;
  otMultiplier: number;
  otHours: number;
  approvedAllowances: number;
}): PayrollRow {
  const otPay = calcOtPay(
    params.monthlySalary,
    params.workHoursPerDay,
    params.otMultiplier,
    params.otHours
  );
  return {
    driverId: params.driverId,
    driverName: params.driverName,
    baseSalary: params.monthlySalary,
    otHours: Math.round(params.otHours * 100) / 100,
    otPay,
    allowances: params.approvedAllowances,
    total: Math.round((params.monthlySalary + otPay + params.approvedAllowances) * 100) / 100,
  };
}
