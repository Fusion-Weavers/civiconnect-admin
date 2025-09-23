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

// Mock data for demonstration
const mockDistrictMetrics = {
  totalWorkers: 8,
  availableWorkers: 5,
  activeIssues: 12,
  completionRate: 87.5,
  pendingVerification: 3,
  completedToday: 7,
  trend: "up" as const,
};

const mockWorkers: (WorkerProfile & { currentTask?: any })[] = [
  {
    employeeId: "worker-1",
    name: "John Smith",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 123-4567",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "busy",
    activeTasksCount: 2,
    completedTasksCount: 45,
    averageCompletionTime: 18.5,
    lastActivity: new Date(Date.now() - 30 * 60 * 1000),
    createdAt: new Date("2024-01-15"),
    currentTask: {
      id: "task-1",
      title: "Fix pothole on Main St",
      location: "123 Main Street",
      priority: "High",
      assignedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
  },
  {
    employeeId: "worker-2",
    name: "Sarah Johnson",
    department: "Utilities",
    position: "Senior Technician",
    phone: "+1 (555) 234-5678",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 0,
    completedTasksCount: 67,
    averageCompletionTime: 14.2,
    lastActivity: new Date(Date.now() - 15 * 60 * 1000),
    createdAt: new Date("2024-01-20"),
  },
  {
    employeeId: "worker-3",
    name: "Mike Rodriguez",
    department: "Parks & Recreation",
    position: "Maintenance Worker",
    phone: "+1 (555) 345-6789",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 1,
    completedTasksCount: 32,
    averageCompletionTime: 22.1,
    lastActivity: new Date(Date.now() - 45 * 60 * 1000),
    createdAt: new Date("2024-02-01"),
  },
  {
    employeeId: "worker-4",
    name: "Lisa Chen",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 456-7890",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "offline",
    activeTasksCount: 0,
    completedTasksCount: 28,
    averageCompletionTime: 19.8,
    lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000),
    createdAt: new Date("2024-01-25"),
  },
];

const mockRecentActivity = [
  {
    id: "activity-1",
    type: "task_completed" as const,
    title: "Pothole repair completed",
    description: "Worker completed pothole repair on Oak Avenue",
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    workerId: "worker-2",
    workerName: "Sarah Johnson",
    location: "456 Oak Avenue",
    priority: "Medium" as const,
  },
  {
    id: "activity-2",
    type: "issue_reported" as const,
    title: "New issue reported",
    description: "Citizen reported broken streetlight",
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    location: "789 Pine Street",
    priority: "High" as const,
  },
  {
    id: "activity-3",
    type: "task_assigned" as const,
    title: "Task assigned to worker",
    description: "Assigned water main repair to John Smith",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    workerId: "worker-1",
    workerName: "John Smith",
    location: "123 Main Street",
    priority: "Critical" as const,
  },
  {
    id: "activity-4",
    type: "task_verified" as const,
    title: "Task verification completed",
    description: "Verified completion of park bench repair",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    workerId: "worker-3",
    workerName: "Mike Rodriguez",
    location: "Central Park",
    priority: "Low" as const,
  },
];

const mockPriorityIssues: (Issue & {
  urgencyScore?: number;
  escalationLevel?: "normal" | "elevated" | "critical";
  timeToDeadline?: number;
})[] = [
  {
    id: "issue-1",
    title: "Water main break on Main Street",
    description: "Major water main break causing flooding",
    category: "Utilities",
    status: "Reported",
    priority: "Critical",
    location: {
      address: "123 Main Street",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: [],
    districtId: "district-1",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-1",
    urgencyScore: 9,
    escalationLevel: "critical",
    timeToDeadline: 2,
  },
  {
    id: "issue-2",
    title: "Broken streetlight creating safety hazard",
    description: "Streetlight out at busy intersection",
    category: "PublicSafety",
    status: "Assigned",
    priority: "High",
    location: {
      address: "456 Oak Avenue",
      lat: 40.713,
      lng: -74.008,
      districtId: "district-1",
    },
    images: [],
    districtId: "district-1",
    assignedTo: "worker-2",
    assignedBy: "officer-1",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-2",
    urgencyScore: 7,
    escalationLevel: "elevated",
    timeToDeadline: 8,
  },
  {
    id: "issue-3",
    title: "Large pothole damaging vehicles",
    description: "Deep pothole causing tire damage",
    category: "PublicWorks",
    status: "Reported",
    priority: "High",
    location: {
      address: "789 Pine Street",
      lat: 40.7125,
      lng: -74.01,
      districtId: "district-1",
    },
    images: [],
    districtId: "district-1",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-3",
    urgencyScore: 6,
    escalationLevel: "normal",
  },
];

function DistrictDashboardContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dashboardLoading, setDashboardLoading] = useState(true);

  useEffect(() => {
    // Simulate loading dashboard data
    const loadDashboardData = async () => {
      setDashboardLoading(true);
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setDashboardLoading(false);
    };

    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const handleMessageWorker = (workerId: string) => {
    const worker = mockWorkers.find((w) => w.employeeId === workerId);
    toast({
      title: "Message Worker",
      description: `Opening message interface for ${worker?.name || "worker"}`,
    });
  };

  const handleViewWorkerDetails = (workerId: string) => {
    const worker = mockWorkers.find((w) => w.employeeId === workerId);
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

  const handleAssignIssue = (issueId: string) => {
    toast({
      title: "Assign Issue",
      description: `Opening task assignment interface for issue ${issueId}`,
    });
  };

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
      <LazyComponentWrapper fallbackType="dashboard">
        <DistrictOverviewCards
          metrics={mockDistrictMetrics}
          loading={dashboardLoading}
        />
      </LazyComponentWrapper>

      {/* Priority Issues Alert */}
      <LazyComponentWrapper fallbackType="component">
        <PriorityIssuesAlert
          issues={mockPriorityIssues}
          loading={dashboardLoading}
          onViewIssue={handleViewIssue}
          onAssignIssue={handleAssignIssue}
        />
      </LazyComponentWrapper>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <LazyComponentWrapper fallbackType="component">
          <RecentActivityFeed
            activities={mockRecentActivity}
            loading={dashboardLoading}
          />
        </LazyComponentWrapper>

        {/* Worker Status Grid */}
        <LazyComponentWrapper fallbackType="component">
          <WorkerStatusGrid
            workers={mockWorkers}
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
