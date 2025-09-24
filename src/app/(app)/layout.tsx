import { AppShell } from "@/components/app-shell";
import { AppIntegrationWrapper } from "@/components/app-integration";
import { AutoRoutingProvider } from "@/components/auto-routing-provider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppIntegrationWrapper>
      <AutoRoutingProvider />
      <AppShell>{children}</AppShell>
    </AppIntegrationWrapper>
  );
}
