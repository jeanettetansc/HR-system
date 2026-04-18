import BossNav from "@/components/boss-nav";

export default function BossDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BossNav />
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </>
  );
}
