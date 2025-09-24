"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  DashboardPageWrapper,
  LazyComponentWrapper,
  withRoleProtection,
} from "@/components/app-integration";
import {
  DistrictOverviewCards,
  RecentActivityFeed,
  WorkerStatusGrid,
  PriorityIssuesAlert,
} from "@/components/district-officer";
import { Activity } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WorkerProfile, Issue } from "@/lib/types";
import {
  DistrictDataService,
  DistrictMetrics,
  RecentActivity
} from "@/lib/district-data-service";

function DistrictDashboardContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [metrics, setMetrics] = useState<DistrictMetrics>({
    totalWorkers: 0,
    availableWorkers: 0,
    activeIssues: 0,
    completionRate: 0,
    pendingVerification: 0,
    completedToday: 0,
    trend: "stable",
  });
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [priorityIssues, setPriorityIssues] = useState<Issue[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    if (!user?.districtId) {
      setDashboardLoading(false);
      return;
    }

    const loadDashboardData = async () => {
      setDashboardLoading(true);

      try {
        // Load all data in parallel for better performance
        const [districtMetrics, districtWorkers, districtPriorityIssues, districtActivity] = await Promise.all([
          DistrictDataService.getDistrictMetrics(user.districtId!),
          DistrictDataService.getDistrictWorkers(user.districtId!),
          DistrictDataService.getPriorityIssues(user.districtId!),
          DistrictDataService.getRecentActivity(user.districtId!, 10),
        ]);

        setMetrics(districtMetrics);
        setWorkers(districtWorkers);
        setPriorityIssues(districtPriorityIssues);
        setRecentActivity(districtActivity);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
        toast({
          title: "Error Loading Dashboard",
          description: "Failed to load dashboard data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setDashboardLoading(false);
      }
    };

    // Initial load
    loadDashboardData();

    // Set up real-time subscriptions for live updates
    const unsubscribeMetrics = DistrictDataService.subscribeToDistrictMetrics(
      user.districtId,
      setMetrics
    );

    const unsubscribeWorkers = DistrictDataService.subscribeToWorkers(
      user.districtId,
      setWorkers
    );

    const unsubscribeIssues = DistrictDataService.subscribeToIssues(
      user.districtId,
      (issues) => {
        // Filter for priority issues
        const highPriorityIssues = issues.filter(
          issue =>
            ["High", "Critical"].includes(issue.priority) &&
            ["Reported", "Assigned", "In Progress"].includes(issue.status)
        ).slice(0, 10);
        setPriorityIssues(highPriorityIssues);
      }
    );

    // Cleanup subscriptions on unmount
    return () => {
      unsubscribeMetrics();
      unsubscribeWorkers();
      unsubscribeIssues();
    };
  }, [user?.districtId, toast]);

  // Refresh activity feed every 30 seconds
  useEffect(() => {
    if (!user?.districtId) return;

    const refreshActivity = async () => {
      try {
        const activity = await DistrictDataService.getRecentActivity(user.districtId!, 10);
        setRecentActivity(activity);
      } catch (error) {
        console.error("Error refreshing activity:", error);
      }
    };

    const interval = setInterval(refreshActivity, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [user?.districtId]);

  const handleMessageWorker = (workerId: string) => {
    const worker = workers.find((w) => w.employeeId === workerId);
    toast({
      title: "Message Worker",
      description: `Opening message interface for ${worker?.name || "worker"}`,
    });
  };

  const handleViewWorkerDetails = (workerId: string) => {
    const worker = workers.find((w) => w.employeeId === workerId);
    toast({
      title: "Worker Details",
      description: `Viewing detailed profile for ${worker?.name || "worker"}`,
    });
  };

  const handleViewIssue = (issueId: string) => {
    toast({
      title: "View Issue",
      description: `Opening issue details for ${issueId}`,
    });
  };

  const handleAssignIssue = async (issueId: string) => {
    if (!user?.id) {
      toast({
        title: "Error",
        description: "User not authenticated",
        variant: "destructive",
      });
      return;
    }

    // For now, just show the toast. In a real implementation, 
    // you would open a modal to select a worker and assign the issue
    toast({
      title: "Assign Issue",
      description: `Opening task assignment interface for issue ${issueId}`,
    });
  };

  // Show loading state with modern design
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 flex items-center justify-center">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl p-12 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Loading Dashboard...
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-2">
            Setting up your district operations center
          </p>
        </div>
      </div>
    );
  }

  if (!user.districtId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 flex items-center justify-center p-6">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl p-12 text-center max-w-md">
          <div className="text-6xl mb-6">🏢</div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
            No District Assigned
          </h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You are not currently assigned to a district. Please contact your administrator to get access to district operations.
          </p>
          <div className="mt-6">
            <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl px-6">
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-black dark:text-white tracking-tight flex items-center gap-2">
                  <span>Welcome,</span>
                  <span className="font-extrabold text-black dark:text-white">{user.name.split(' ')[0]}</span>
                </h1>
                <p className="text-base text-slate-600 dark:text-slate-300 mt-1">District Admin Dashboard</p>
              </div>
            </div>
          </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/60 dark:bg-green-900/30 backdrop-blur-md rounded-full border border-green-300 dark:border-green-800 shadow-md">
                <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse shadow-green-400/50 shadow-lg"></div>
                <span className="text-sm font-semibold text-green-700 dark:text-green-300 tracking-wide">Live Data</span>
              </div>
            </div>
        </div>
      </div>

      <div className="px-6 py-4 space-y-6">
        {/* Overview Cards - Distributed Layout */}
        <LazyComponentWrapper fallbackType="component">
          <DistrictOverviewCards
            metrics={metrics}
            loading={dashboardLoading}
          />
        </LazyComponentWrapper>

        {/* Priority Issues and Live Activity - Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Priority Issues - Left Column */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-orange-200/50 dark:border-orange-800/50 shadow-xl p-6">
            <LazyComponentWrapper fallbackType="component">
              <PriorityIssuesAlert
                issues={priorityIssues.map(issue => ({
                  ...issue,
                  urgencyScore: issue.priority === "Critical" ? 9 :
                    issue.priority === "High" ? 7 : 5,
                  escalationLevel: issue.priority === "Critical" ? "critical" as const :
                    issue.priority === "High" ? "elevated" as const : "normal" as const,
                  timeToDeadline: issue.priority === "Critical" ? 2 :
                    issue.priority === "High" ? 8 : 24,
                }))}
                loading={dashboardLoading}
                onViewIssue={handleViewIssue}
                onAssignIssue={handleAssignIssue}
              />
            </LazyComponentWrapper>
          </div>

          {/* Live Activity Feed - Right Column */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]">
            <LazyComponentWrapper fallbackType="component">
              <RecentActivityFeed
                activities={recentActivity}
                loading={dashboardLoading}
              />
            </LazyComponentWrapper>
          </div>
        </div>

        {/* Worker Status Grid */}
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <span className="text-white text-lg">👷‍♂️</span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
                Worker Status
              </h2>
            </div>
            <LazyComponentWrapper fallbackType="component">
              <WorkerStatusGrid
                workers={workers.map(worker => {
                  // Find current task for the worker if they have active tasks
                  const hasActiveTask = worker.activeTasksCount > 0;
                  return {
                    ...worker,
                    currentTask: hasActiveTask ? {
                      id: "task-placeholder",
                      title: `${worker.activeTasksCount} active task${worker.activeTasksCount > 1 ? 's' : ''}`,
                      location: "Various locations",
                      priority: "Medium" as const,
                      assignedAt: new Date(worker.lastActivity),
                    } : undefined,
                  };
                })}
                loading={dashboardLoading}
                onMessageWorker={handleMessageWorker}
                onViewWorkerDetails={handleViewWorkerDetails}
              />
            </LazyComponentWrapper>
        </div>
      </div>
    </div>
  )
}

// Export the protected component
export default withRoleProtection(
  () => (
    <DistrictDashboardContent />
  ),
  ["district_officer"],
  "DistrictDashboard"
);
