"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { optimizedQueries } from "@/lib/firebase-cache";
import { usePerformanceMonitor } from "@/hooks/use-performance-monitor";
import { shouldMonitorComponent } from "@/lib/performance-config";
import {
  DashboardPageWrapper,
  LazyComponentWrapper,
  withRoleProtection,
} from "@/components/app-integration";
import {
  LazyStateOverviewCards,
  LazyDistrictPerformanceTable,
  LazyStateIssuesMap,
} from "@/components/lazy-components";
import { SeedStateAdminsButton } from "@/components/SeedStateAdminsButton";
import { SeedDistrictOfficersButton } from "@/components/SeedDistrictOfficersButton";
import { getTimeDifferenceInHours } from "@/lib/utils";
import type { District, Issue, WorkerProfile } from "@/lib/types";

interface StateOverviewData {
  totalDistricts: number;
  totalOfficers: number;
  totalWorkers: number;
  activeIssues: number;
}

interface DistrictPerformanceData {
  id: string;
  name: string;
  officerName: string;
  totalIssues: number;
  completedIssues: number;
  completionRate: number;
  activeIssues: number;
  averageResolutionTime: number;
  lastActivity: Date;
  trend: "up" | "down" | "stable";
}

function StateDashboardContent() {
  const { user } = useAuth();
  const router = useRouter();

  // State variables must be declared before any hooks
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [districtsData, setDistrictsData] = useState<District[]>([]);
  const [issuesData, setIssuesData] = useState<Issue[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [overviewData, setOverviewData] = useState<StateOverviewData | null>(null);
  const [districtData, setDistrictData] = useState<DistrictPerformanceData[]>([]);

  // Performance monitoring (controlled by configuration)
  const { markDataLoadStart, markDataLoadEnd } = usePerformanceMonitor({
    componentName: "StateDashboard",
    enableLogging: shouldMonitorComponent("StateDashboard"),
  });

  // Process data effect
  useEffect(() => {
    const processData = async () => {
      if (!districtsData || !issuesData) return;

      markDataLoadStart();

      try {
        // Get workers count from analytics or fallback to direct query
        let workersCount = 0;
        if (analyticsData && Array.isArray(analyticsData) && analyticsData.length > 0) {
          workersCount = analyticsData[0]?.totalWorkers || 0;
        } else {
          // Fallback: count workers directly (this will be cached)
          const workersData = await Promise.all(
            districtsData.map((district) =>
              optimizedQueries.getDistrictWorkers(district.id)
            )
          );
          workersCount = workersData.reduce(
            (sum, districtWorkers) => sum + districtWorkers.length,
            0
          );
        }

        // Calculate overview data
        const activeIssues = issuesData.filter(
          (issue) => !["Verified", "Closed"].includes(issue.status)
        ).length;

        const calculatedOverviewData: StateOverviewData = {
          totalDistricts: districtsData.length,
          totalOfficers: districtsData.length, // Assuming 1 officer per district
          totalWorkers: workersCount,
          activeIssues: activeIssues,
        };

        // Calculate district performance data with optimized processing
        const districtPerformanceData: DistrictPerformanceData[] = districtsData.map(
          (district) => {
            const districtIssues = issuesData.filter(
              (issue) => issue.districtId === district.id
            );
            const completedIssues = districtIssues.filter((issue) =>
              ["Completed", "Verified", "Closed"].includes(issue.status)
            );
            const activeDistrictIssues = districtIssues.filter(
              (issue) => !["Verified", "Closed"].includes(issue.status)
            );

            // Calculate average resolution time for completed issues
            const completedWithTimes = completedIssues.filter(
              (issue) => issue.completedAt && issue.createdAt
            );
            const avgResolutionTime =
              completedWithTimes.length > 0
                ? completedWithTimes.reduce((sum, issue) => {
                  const resolutionTime = getTimeDifferenceInHours(
                    issue.createdAt,
                    issue.completedAt
                  );
                  return sum + resolutionTime;
                }, 0) / completedWithTimes.length
                : 0;

            const completionRate =
              districtIssues.length > 0
                ? (completedIssues.length / districtIssues.length) * 100
                : 0;

            return {
              id: district.id,
              name: district.name,
              officerName: `Officer ${district.id.slice(-4)}`, // Placeholder - would need to fetch actual officer data
              totalIssues: districtIssues.length,
              completedIssues: completedIssues.length,
              completionRate: completionRate,
              activeIssues: activeDistrictIssues.length,
              averageResolutionTime: avgResolutionTime,
              lastActivity: district.lastActivity,
              trend:
                completionRate >= 75
                  ? "up"
                  : completionRate >= 50
                    ? "stable"
                    : ("down" as "up" | "down" | "stable"),
            };
          }
        );

        setOverviewData(calculatedOverviewData);
        setDistrictData(districtPerformanceData);
        markDataLoadEnd();
      } catch (error) {
        console.error("Error processing dashboard data:", error);
        markDataLoadEnd();
      }
    };

    processData();
  }, [districtsData, issuesData, analyticsData, markDataLoadStart, markDataLoadEnd]);

  // Load initial data effect
  useEffect(() => {
    if (user && user.stateId) {
      loadDashboardData();
    }
  }, [user?.stateId]);

  const loadDashboardData = async () => {
    if (!user?.stateId) return;

    markDataLoadStart();
    setDistrictsLoading(true);
    setIssuesLoading(true);
    setAnalyticsLoading(true);

    try {
      const districts = await optimizedQueries.getStateDistricts(user.stateId);
      setDistrictsData(districts as District[]);
    } catch (error) {
      console.error("Error loading districts data:", error);
    } finally {
      setDistrictsLoading(false);
    }

    try {
      const issues = await optimizedQueries.getStateIssues(user.stateId, 200);
      setIssuesData(issues as Issue[]);
    } catch (error) {
      console.error("Error loading issues data:", error);
    } finally {
      setIssuesLoading(false);
    }

    try {
      const analytics = await optimizedQueries.getStateAnalytics(user.stateId);
      setAnalyticsData(analytics);
    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setAnalyticsLoading(false);
    }

    markDataLoadEnd();
  };

  const handleViewDistrict = (districtId: string) => {
    router.push(`/state/districts/${districtId}`);
  };

  const handleIssueSelect = (issue: Issue) => {
    router.push(`/issues/${issue.id}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Welcome back, {user?.name}
        </div>
        <div className="flex gap-2">
          <SeedStateAdminsButton />
          <SeedDistrictOfficersButton />
        </div>
      </div>

      {/* Overview Cards - Lazy loaded with error boundary */}
      <LazyComponentWrapper fallbackType="component">
        <LazyStateOverviewCards data={overviewData} loading={districtsLoading || issuesLoading || analyticsLoading} />
      </LazyComponentWrapper>

      {/* District Performance Table - Lazy loaded with error boundary */}
      <LazyComponentWrapper fallbackType="table">
        <LazyDistrictPerformanceTable
          data={districtData}
          loading={districtsLoading || issuesLoading || analyticsLoading}
          onViewDistrict={handleViewDistrict}
        />
      </LazyComponentWrapper>

      {/* State Issues Map - Lazy loaded with error boundary */}
      <LazyComponentWrapper fallbackType="map">
        <LazyStateIssuesMap
          issues={issuesData}
          loading={issuesLoading}
          onIssueSelect={handleIssueSelect}
        />
      </LazyComponentWrapper>
    </div>
  );
}

// Export the protected component
export default withRoleProtection(
  () => (
    <DashboardPageWrapper
      title="State Admin Dashboard"
      description="Monitor and manage all districts in your state"
    >
      <StateDashboardContent />
    </DashboardPageWrapper>
  ),
  ["state_admin"],
  "StateDashboard"
);
