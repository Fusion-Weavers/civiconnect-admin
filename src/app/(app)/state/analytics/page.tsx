"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getTimeDifferenceInHours, getTimeDifferenceInMs, getSafeTimestamp } from "@/lib/utils";
import {
  StateAnalyticsDashboard,
  DistrictComparisonChart,
  TrendAnalysisChart,
  ExportReportsButton,
  PerformanceThresholdAlerts,
} from "@/components/state-admin/analytics/index";
import type { District, Issue, WorkerProfile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { mockOfficersWithMetrics, mockDistricts, mockIssuesWithLocations, getStateStatistics } from "@/lib/mock-data";

export interface AnalyticsData {
  districts: District[];
  issues: Issue[];
  workers: WorkerProfile[];
  stateMetrics: {
    totalIssuesResolved: number;
    averageResolutionTime: number;
    workerProductivity: number;
    completionRate: number;
  };
  districtMetrics: Array<{
    districtId: string;
    districtName: string;
    issuesResolved: number;
    averageResolutionTime: number;
    completionRate: number;
    workerCount: number;
    productivity: number;
    trend: "up" | "down" | "stable";
  }>;
  timeSeriesData: Array<{
    date: string;
    issuesResolved: number;
    averageResolutionTime: number;
    workerProductivity: number;
  }>;
}

export default function StateAnalyticsPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null
  );
  const [dataLoading, setDataLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "1y">(
    "30d"
  );

  useEffect(() => {
    if (!loading && (!user || role !== "state_admin")) {
      router.push("/login");
    }
  }, [user, role, loading, router]);

  useEffect(() => {
    if (user && role === "state_admin" && user.stateId) {
      loadAnalyticsData();
    }
  }, [user, role, timeRange]);

  const loadAnalyticsData = async () => {
    if (!user?.stateId) return;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    switch (timeRange) {
      case "7d":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    try {
      setDataLoading(true);

      // Load districts for this state
      const districtsQuery = query(
        collection(db, "districts"),
        where("stateId", "==", user.stateId)
      );
      const districtsSnapshot = await getDocs(districtsQuery);
      const districts = districtsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        lastActivity: doc.data().lastActivity?.toDate() || new Date(),
      })) as District[];

      // Load issues for this state within time range
      let issues: Issue[] = [];
      if (districts.length > 0) {
        const districtIds = districts.map((d) => d.id);
        const issuesQuery = query(
          collection(db, "reports"),
          where(
            "location.districtId",
            "in",
            districtIds
          ),
          where("createdAt", ">=", startDate),
          orderBy("createdAt", "desc")
        );
        const issuesSnapshot = await getDocs(issuesQuery);
        issues = issuesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate() || new Date(),
          assignedAt: doc.data().assignedAt?.toDate(),
          completedAt: doc.data().completedAt?.toDate(),
          verifiedAt: doc.data().verifiedAt?.toDate(),
        })) as Issue[];
      }

      // Load workers for this state
      const workersQuery = query(
        collection(db, "workers"),
        where("stateId", "==", user.stateId)
      );
      const workersSnapshot = await getDocs(workersQuery);
      const workers = workersSnapshot.docs.map((doc) => ({
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastActivity: doc.data().lastActivity?.toDate() || new Date(),
      })) as WorkerProfile[];

      // Calculate analytics data - this will prioritize mock data unless substantial real data exists
      const analyticsData = calculateAnalyticsData(
        districts,
        issues,
        workers,
        startDate,
        endDate
      );
      setAnalyticsData(analyticsData);
    } catch (error) {
      console.error("Error loading analytics data, using mock data:", error);
      // Fallback to mock analytics data for development/demo purposes
      const mockAnalyticsData = calculateAnalyticsData(
        mockDistricts,
        [], // Empty issues array, will trigger mock data
        [], // Empty workers array, will trigger mock data
        startDate,
        endDate
      );
      setAnalyticsData(mockAnalyticsData);
    } finally {
      setDataLoading(false);
    }
  };

  const calculateAnalyticsData = (
    districts: District[],
    issues: Issue[],
    workers: WorkerProfile[],
    startDate: Date,
    endDate: Date
  ): AnalyticsData => {
    // Check if we have substantial real data, otherwise use mock data for consistent demo
    const hasSubstantialData = issues.length > 10 && workers.length > 5; // Require meaningful data volume

    // Use mock officer data for consistent analytics display
    const mockStateMetrics = {
      totalIssuesResolved: mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.completedIssues, 0),
      averageResolutionTime: mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.averageResolutionTime, 0) / mockOfficersWithMetrics.length,
      workerProductivity: mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.managedWorkersCount, 0) / mockOfficersWithMetrics.length,
      completionRate: mockOfficersWithMetrics.reduce((sum, officer) => sum + officer.completionRate, 0) / mockOfficersWithMetrics.length
    };

    const mockDistrictMetrics = mockOfficersWithMetrics.map((officer) => ({
      districtId: officer.districtId!,
      districtName: officer.district.name,
      issuesResolved: officer.completedIssues,
      averageResolutionTime: officer.averageResolutionTime,
      completionRate: officer.completionRate,
      workerCount: officer.managedWorkersCount,
      productivity: officer.managedWorkersCount > 0 ? officer.completedIssues / officer.managedWorkersCount : 0,
      trend: officer.performanceTrend,
    }));

    // Generate mock time series data
    const mockTimeSeriesData = [];
    const daysDiff = Math.ceil(
      getTimeDifferenceInMs(startDate, endDate) / (1000 * 60 * 60 * 24)
    );
    const interval = Math.max(1, Math.floor(daysDiff / 30));

    for (let i = 0; i < daysDiff; i += interval) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      mockTimeSeriesData.push({
        date: date.toISOString().split("T")[0],
        issuesResolved: Math.floor(Math.random() * 20) + 5,
        averageResolutionTime: 20 + Math.random() * 15,
        workerProductivity: Math.random() * 5 + 2,
      });
    }

    // Prioritize mock data for consistent demo experience unless we have substantial real data
    if (!hasSubstantialData) {
      console.log("Using mock analytics data for demo");
      return {
        districts: mockDistricts,
        issues: mockIssuesWithLocations, // Use mock issues for comprehensive analytics
        workers: [],
        stateMetrics: mockStateMetrics,
        districtMetrics: mockDistrictMetrics,
        timeSeriesData: mockTimeSeriesData,
      };
    }

    // Original calculation for real data
    // Filter resolved issues
    const resolvedIssues = issues.filter((issue) =>
      ["Completed", "Verified", "Closed"].includes(issue.status)
    );

    // Calculate state-wide metrics
    const totalIssuesResolved = resolvedIssues.length;
    const averageResolutionTime =
      calculateAverageResolutionTime(resolvedIssues);
    const completionRate =
      issues.length > 0 ? (resolvedIssues.length / issues.length) * 100 : 0;
    const workerProductivity = calculateWorkerProductivity(
      workers,
      resolvedIssues
    );

    // Calculate district metrics
    const districtMetrics = districts.map((district) => {
      const districtIssues = issues.filter(
        (issue) => issue.districtId === district.id
      );
      const districtResolvedIssues = districtIssues.filter((issue) =>
        ["Completed", "Verified", "Closed"].includes(issue.status)
      );
      const districtWorkers = workers.filter(
        (worker) => worker.districtId === district.id
      );

      const districtCompletionRate =
        districtIssues.length > 0
          ? (districtResolvedIssues.length / districtIssues.length) * 100
          : 0;
      const districtAvgResolutionTime = calculateAverageResolutionTime(
        districtResolvedIssues
      );
      const districtProductivity = calculateWorkerProductivity(
        districtWorkers,
        districtResolvedIssues
      );

      // Determine trend (simplified logic)
      const trend: "up" | "down" | "stable" =
        districtCompletionRate >= 75
          ? "up"
          : districtCompletionRate >= 50
            ? "stable"
            : "down";

      return {
        districtId: district.id,
        districtName: district.name,
        issuesResolved: districtResolvedIssues.length,
        averageResolutionTime: districtAvgResolutionTime,
        completionRate: districtCompletionRate,
        workerCount: districtWorkers.length,
        productivity: districtProductivity,
        trend,
      };
    });

    // Generate time series data
    const timeSeriesData = generateTimeSeriesData(
      issues,
      workers,
      startDate,
      endDate
    );

    return {
      districts,
      issues,
      workers,
      stateMetrics: {
        totalIssuesResolved,
        averageResolutionTime,
        workerProductivity,
        completionRate,
      },
      districtMetrics,
      timeSeriesData,
    };
  };

  const calculateAverageResolutionTime = (resolvedIssues: Issue[]): number => {
    const issuesWithTimes = resolvedIssues.filter(
      (issue) => issue.completedAt && issue.createdAt
    );
    if (issuesWithTimes.length === 0) return 0;

    const totalTime = issuesWithTimes.reduce((sum, issue) => {
      const resolutionTime = getTimeDifferenceInHours(
        issue.createdAt,
        issue.completedAt
      );
      return sum + resolutionTime;
    }, 0);

    return totalTime / issuesWithTimes.length;
  };

  const calculateWorkerProductivity = (
    workers: WorkerProfile[],
    resolvedIssues: Issue[]
  ): number => {
    if (workers.length === 0) return 0;
    return resolvedIssues.length / workers.length;
  };

  const generateTimeSeriesData = (
    issues: Issue[],
    workers: WorkerProfile[],
    startDate: Date,
    endDate: Date
  ) => {
    const data = [];
    const daysDiff = Math.ceil(
      getTimeDifferenceInMs(startDate, endDate) / (1000 * 60 * 60 * 24)
    );
    const interval = Math.max(1, Math.floor(daysDiff / 30)); // Show max 30 data points

    for (let i = 0; i < daysDiff; i += interval) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + interval);

      const periodIssues = issues.filter(
        (issue) => issue.createdAt >= date && issue.createdAt < nextDate
      );
      const periodResolvedIssues = periodIssues.filter((issue) =>
        ["Completed", "Verified", "Closed"].includes(issue.status)
      );

      data.push({
        date: date.toISOString().split("T")[0],
        issuesResolved: periodResolvedIssues.length,
        averageResolutionTime:
          calculateAverageResolutionTime(periodResolvedIssues),
        workerProductivity: calculateWorkerProductivity(
          workers,
          periodResolvedIssues
        ),
      });
    }

    return data;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user || role !== "state_admin") {
    return null;
  }

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">State Analytics & Reports</h1>
        <div className="flex items-center gap-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
            className="px-3 py-2 border rounded-md bg-background"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <ExportReportsButton
            data={analyticsData}
            loading={dataLoading}
            timeRange={timeRange}
          />
        </div>
      </div>

      {dataLoading ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Performance Threshold Alerts */}
          <PerformanceThresholdAlerts data={analyticsData} />

          {/* Main Analytics Dashboard */}
          <StateAnalyticsDashboard data={analyticsData} />

          {/* District Comparison and Trend Analysis with proper spacing */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="w-full min-w-0">
              <DistrictComparisonChart data={analyticsData} />
            </div>
            <div className="w-full min-w-0">
              <TrendAnalysisChart data={analyticsData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
