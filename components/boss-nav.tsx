"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createAnonClient } from "@/lib/auth/supabase";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/boss", label: "Overview" },
  { href: "/boss/attendance", label: "Attendance" },
  { href: "/boss/allowances", label: "Allowances" },
  { href: "/boss/drivers", label: "Drivers" },
  { href: "/boss/payroll", label: "Payroll" },
  { href: "/boss/settings", label: "Settings" },
];

export default function BossNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createAnonClient();
    await supabase.auth.signOut();
    router.push("/boss/login");
  }

  return (
    <nav className="border-b bg-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 flex items-center gap-1 h-14 overflow-x-auto">
        <span className="font-bold text-sm mr-3 shrink-0">🚛 HR</span>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "px-3 py-1.5 rounded text-sm shrink-0 whitespace-nowrap transition-colors",
              pathname === item.href
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            {item.label}
          </Link>
        ))}
        <div className="ml-auto shrink-0">
          <Button variant="ghost" size="sm" onClick={handleLogout}>Logout</Button>
        </div>
      </div>
    </nav>
  );
}
