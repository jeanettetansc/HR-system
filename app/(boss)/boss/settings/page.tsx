"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Config {
  monthly_salary: number;
  overnight_rate: number;
  work_hours_per_day: number;
  ot_multiplier: number;
}

export default function SettingsPage() {
  const router = useRouter();
  const [config, setConfig] = useState<Config>({ monthly_salary: 3000, overnight_rate: 100, work_hours_per_day: 9, ot_multiplier: 1.5 });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/boss/settings")
      .then(async (res) => {
        if (res.status === 401) { router.push("/boss/login"); return; }
        const data = await res.json();
        if (data.config) setConfig(data.config);
      });
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMessage("");
    const res = await fetch("/api/boss/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setLoading(false);
    setMessage(res.ok ? "Settings saved." : "Failed to save.");
  }

  function field(key: keyof Config) {
    return {
      value: config[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setConfig({ ...config, [key]: parseFloat(e.target.value) || 0 }),
    };
  }

  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-2xl font-bold">Settings</h1>
      <Card>
        <CardHeader><CardTitle className="text-base">Payroll Configuration</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <Label>Monthly Salary (RM) — applies to all drivers</Label>
              <Input type="number" min="0" step="0.01" required {...field("monthly_salary")} />
            </div>
            <div className="space-y-1">
              <Label>Overnight Allowance Rate (RM per night)</Label>
              <Input type="number" min="0" step="0.01" required {...field("overnight_rate")} />
            </div>
            <div className="space-y-1">
              <Label>Normal Working Hours Per Day</Label>
              <Input type="number" min="1" max="24" required {...field("work_hours_per_day")} />
            </div>
            <div className="space-y-1">
              <Label>OT Multiplier (e.g. 1.5 = 1.5× hourly rate)</Label>
              <Input type="number" min="1" step="0.1" required {...field("ot_multiplier")} />
            </div>
            {message && <p className={`text-sm font-medium ${message.includes("Failed") ? "text-red-600" : "text-green-600"}`}>{message}</p>}
            <Button type="submit" disabled={loading}>{loading ? "Saving…" : "Save Settings"}</Button>
          </form>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">
        OT formula: hourly rate = monthly salary ÷ (26 × hours/day). OT pay = OT hours × hourly rate × multiplier.
      </p>
    </div>
  );
}
