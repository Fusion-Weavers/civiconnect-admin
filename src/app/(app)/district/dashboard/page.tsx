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

  // Show loading state
  if (!user) {
    return <div className="p-4">Loading...</div>;
  }

  if (!user.districtId) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900">No District Assigned</h2>
          <p className="text-gray-600">You are not currently assigned to a district. Please contact your administrator.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          <Link href="/district/issues">
            <Button className="bg-blue-600 hover:bg-blue-700">
              Manage Issues
            </Button>
          </Link>
          <Link href="/district/workers">
            <Button variant="outline">Manage Workers</Button>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <LazyComponentWrapper fallbackType="component">
        <DistrictOverviewCards
          metrics={metrics}
          loading={dashboardLoading}
        />
      </LazyComponentWrapper>

      {/* Priority Issues Alert */}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <LazyComponentWrapper fallbackType="component">
          <RecentActivityFeed
            activities={recentActivity}
            loading={dashboardLoading}
          />
        </LazyComponentWrapper>

        {/* Worker Status Grid */}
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
  );
}

// Export the protected component
export default withRoleProtection(
  () => (
    <DashboardPageWrapper
      title="District Officer Dashboard"
      description="Manage your district's workers, issues, and daily operations"
    >
      <DistrictDashboardContent />
    </DashboardPageWrapper>
  ),
  ["district_officer"],
  "DistrictDashboard"
);
