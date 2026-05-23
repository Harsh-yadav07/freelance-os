import { DashboardProvider } from "@/components/dashboard-store";
import { DashboardShell } from "@/components/dashboard-shell";
import { AuthWrapper } from "@/components/auth-wrapper";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper>
      <DashboardProvider>
        <DashboardShell>{children}</DashboardShell>
      </DashboardProvider>
    </AuthWrapper>
  );
}
