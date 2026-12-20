import { AppShell } from "@/components/layout/app-shell";
import { RequireAuth } from "@/components/providers/require-auth";

// A layout wraps every page inside its folder. So /dashboard (and any future
// /dashboard/... page) is guarded by RequireAuth and gets the AppShell header.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
