import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // O middleware já protege, mas aqui é o "cinto e suspensório".
  if (!user) {
    redirect("/login");
  }

  return <DashboardShell userEmail={user.email ?? ""}>{children}</DashboardShell>;
}
