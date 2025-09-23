import { AppShell } from "@/components/app-shell";
import { AppIntegrationWrapper } from "@/components/app-integration";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppIntegrationWrapper>
      <AppShell>{children}</AppShell>
    </AppIntegrationWrapper>
  );
}
