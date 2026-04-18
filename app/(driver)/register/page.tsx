"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", icNumber: "", phone: "", pin: "", confirmPin: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.pin !== form.confirmPin) {
      setError("PINs do not match.");
      return;
    }
    if (form.pin.length < 4) {
      setError("PIN must be at least 4 digits.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/driver/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: form.fullName, icNumber: form.icNumber, phone: form.phone, pin: form.pin }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Registration failed.");
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full">
          <CardContent className="pt-6 text-center space-y-3">
            <div className="text-4xl">✅</div>
            <p className="font-semibold text-lg">Registration submitted!</p>
            <p className="text-sm text-muted-foreground">Your account is pending approval. Please wait for the boss to activate it.</p>
            <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-center text-xl">Driver Registration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input required placeholder="As per IC" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>IC Number</Label>
              <Input required placeholder="e.g. 900101-10-1234" value={form.icNumber} onChange={(e) => setForm({ ...form, icNumber: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Phone Number</Label>
              <Input placeholder="e.g. 0123456789" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Set PIN (4–6 digits)</Label>
              <Input required type="password" inputMode="numeric" maxLength={6} placeholder="••••" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Confirm PIN</Label>
              <Input required type="password" inputMode="numeric" maxLength={6} placeholder="••••" value={form.confirmPin} onChange={(e) => setForm({ ...form, confirmPin: e.target.value })} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting…" : "Register"}
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => router.push("/login")}>
              Already registered? Log in
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
