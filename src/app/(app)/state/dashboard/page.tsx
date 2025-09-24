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
import { mockOfficersWithMetrics, mockDistricts, mockIssuesWithLocations, getStateStatistics } from "@/lib/mock-data";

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

        // Calculate overview data - use mock data when available
        const activeIssues = issuesData.length > 0
          ? issuesData.filter((issue) => !["Verified", "Closed"].includes(issue.status)).length
          : mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.activeIssues, 0);

        const totalWorkers = workersCount > 0
          ? workersCount
          : mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.managedWorkersCount, 0);

        const calculatedOverviewData: StateOverviewData = {
          totalDistricts: districtsData.length,
          totalOfficers: Math.max(districtsData.length, mockOfficersWithMetrics.length), // Use mock officers count if higher
          totalWorkers: totalWorkers,
          activeIssues: activeIssues,
        };

        // Calculate district performance data with optimized processing
        const districtPerformanceData: DistrictPerformanceData[] = districtsData.map(
          (district) => {
            // Try to find officer data from mock data
            const officerData = mockOfficersWithMetrics.find(
              (officer) => officer.districtId === district.id
            );

            if (officerData) {
              // Use officer data from mock
              return {
                id: district.id,
                name: district.name,
                officerName: officerData.name,
                totalIssues: officerData.activeIssues + officerData.completedIssues,
                completedIssues: officerData.completedIssues,
                completionRate: officerData.completionRate,
                activeIssues: officerData.activeIssues,
                averageResolutionTime: officerData.averageResolutionTime,
                lastActivity: officerData.lastActivity,
                trend: officerData.performanceTrend,
              };
            }

            // Fallback to original calculation if no mock data available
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
      console.error("Error loading districts data, using mock data:", error);
      // Fallback to mock data for development/demo purposes
      setDistrictsData(mockDistricts);
    } finally {
      setDistrictsLoading(false);
    }

    try {
      const issues = await optimizedQueries.getStateIssues(user.stateId, 200);

      // Check if we have substantial real data
      if (issues && issues.length > 5) {
        setIssuesData(issues as Issue[]);
        console.log("Using Firebase issues data");
      } else {
        console.log("Using mock issues data for map display");
        setIssuesData(mockIssuesWithLocations);
      }
    } catch (error) {
      console.error("Error loading issues data, using mock data:", error);
      // Fallback to mock issues data for consistent map display
      setIssuesData(mockIssuesWithLocations);
    } finally {
      setIssuesLoading(false);
    }

    try {
      const analytics = await optimizedQueries.getStateAnalytics(user.stateId);
      setAnalyticsData(analytics);
    } catch (error) {
      console.error("Error loading analytics data, using mock data:", error);
      // Fallback to mock analytics data
      setAnalyticsData(getStateStatistics());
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-gray-900">
      {/* Modern header with enhanced typography */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">

              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-slate-800 to-gray-700 dark:from-white dark:via-slate-100 dark:to-gray-200 bg-clip-text text-transparent tracking-tight">
                State Admin Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-700 dark:text-green-400">Live Data</span>
            </div>

          </div>
        </div>
      </div>

      {/* Main content with minimal spacing */}
      <div className="px-6 py-4 space-y-6">
        {/* Clean stats cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <LazyComponentWrapper fallbackType="component">
            <LazyStateOverviewCards data={overviewData} loading={districtsLoading || issuesLoading || analyticsLoading} />
          </LazyComponentWrapper>
        </div>

        {/* Content sections with minimal design */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
          {/* District Performance - Modern Overview */}
          <div className="lg:col-span-4">
            <div className="relative group bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
              {/* Modern gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>

              {/* Subtle background pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-indigo-50/20 dark:from-slate-800/20 dark:via-transparent dark:to-slate-700/10"></div>

              <div className="relative p-7">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    {/* Modern icon with gradient background */}
                    <div className="flex-shrink-0 h-14 w-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                      <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                        District Performance Overview
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        Real-time analytics • Performance metrics • District insights
                      </p>
                    </div>
                  </div>

                  {/* Performance indicator */}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Live Updates</span>
                  </div>
                </div>

                {/* Enhanced table container */}
                <div className="relative">
                  <LazyComponentWrapper fallbackType="table">
                    <LazyDistrictPerformanceTable
                      data={districtData}
                      loading={districtsLoading || issuesLoading || analyticsLoading}
                      onViewDistrict={handleViewDistrict}
                    />
                  </LazyComponentWrapper>
                </div>
              </div>
            </div>
          </div>

          {/* Issues Map - Modern Overview */}
          <div className="lg:col-span-3">
            <div className="relative group bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden min-h-[640px]">
              {/* Modern gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
              {/* Subtle background pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-indigo-50/20 dark:from-slate-800/20 dark:via-transparent dark:to-slate-700/10"></div>
              <div className="relative p-7">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    {/* Modern icon with gradient background */}
                    <div className="flex-shrink-0 h-14 w-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                      <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                        Issues Map Overview
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        Real-time locations • Issue status • State insights
                      </p>
                    </div>
                  </div>
                  {/* Performance indicator */}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Live Updates</span>
                  </div>
                </div>
                {/* Enhanced map container */}
                <div className="relative">
                  <LazyComponentWrapper fallbackType="map">
                    <LazyStateIssuesMap
                      issues={issuesData}
                      loading={issuesLoading}
                      onIssueSelect={handleIssueSelect}
                    />
                  </LazyComponentWrapper>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Export the protected component
export default withRoleProtection(
  () => (
    <DashboardPageWrapper title="">
      <StateDashboardContent />
    </DashboardPageWrapper>
  ),
  ["state_admin"],
  "StateDashboard"
);
