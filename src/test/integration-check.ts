/**
 * Simple integration check to verify all components can be imported
 */

// Test imports for main integration components
import { AppIntegrationWrapper } from "@/components/app-integration";
import { useAppStore } from "@/lib/state-management";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { StandardCard } from "@/components/ui/consistent-styling";

// Test lazy component imports
import {
  LazyStateOverviewCards,
  LazyDistrictPerformanceTable,
  LazyStateIssuesMap,
} from "@/components/lazy-components";

console.log("✅ All integration components imported successfully");

export {
  AppIntegrationWrapper,
  useAppStore,
  ErrorBoundary,
  StandardCard,
  LazyStateOverviewCards,
  LazyDistrictPerformanceTable,
  LazyStateIssuesMap,
};
