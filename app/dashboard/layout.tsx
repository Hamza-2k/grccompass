import "@/app/globals.css";
import { CreateSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardShell } from "./components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Server-side guard: redirect unauthenticated users to /login
  try {
    const supabase = await CreateSupabaseServerClient();
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      redirect("/login");
    }
  } catch (err) {
    // If the envs or client aren't configured, redirect to login as a safe default.
    console.warn("Dashboard auth check failed:", err);
    redirect("/login");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
