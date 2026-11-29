import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardShell } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser(); if (!user) redirect("/login"); if (user.role !== "admin") redirect("/admin");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
