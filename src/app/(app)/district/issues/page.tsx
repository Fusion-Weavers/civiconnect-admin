"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { InternalNotificationService } from "@/lib/internal-notification-service";
import {
  NewReportsQueue,
  TaskAssignmentModal,
  ActiveTasksBoard,
  EnhancedVerificationPanel,
} from "@/components/district-officer";
import { Issue, WorkerProfile, IssuePriority, IssueStatus } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock data for demonstration
const mockNewReports: Issue[] = [
  {
    id: "report-1",
    title: "Broken streetlight on Main Street",
    description:
      "The streetlight at the intersection of Main St and Oak Ave has been out for 3 days, creating a safety hazard for pedestrians and drivers.",
    category: "PublicSafety",
    status: "Reported",
    priority: "High",
    location: {
      address: "123 Main Street & Oak Avenue",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: ["image1.jpg", "image2.jpg"],
    districtId: "district-1",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-1",
  },
  {
    id: "report-2",
    title: "Large pothole damaging vehicles",
    description:
      "Deep pothole on Pine Street is causing tire damage to vehicles. Multiple residents have reported damage.",
    category: "PublicWorks",
    status: "Reported",
    priority: "Critical",
    location: {
      address: "456 Pine Street",
      lat: 40.7125,
      lng: -74.008,
      districtId: "district-1",
    },
    images: ["image3.jpg"],
    districtId: "district-1",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-2",
  },
  {
    id: "report-3",
    title: "Graffiti on public building",
    description:
      "Vandalism on the side of the community center building needs to be cleaned.",
    category: "PublicWorks",
    status: "Reported",
    priority: "Medium",
    location: {
      address: "789 Community Center Drive",
      lat: 40.713,
      lng: -74.01,
      districtId: "district-1",
    },
    images: ["image4.jpg", "image5.jpg", "image6.jpg"],
    districtId: "district-1",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-3",
  },
];

const mockActiveTasks: (Issue & {
  worker?: WorkerProfile;
  progressPercentage?: number;
})[] = [
  {
    id: "task-1",
    title: "Fix water main leak",
    description: "Emergency water main repair on Elm Street",
    category: "Utilities",
    status: "In Progress",
    priority: "Critical",
    location: {
      address: "321 Elm Street",
      lat: 40.7135,
      lng: -74.012,
      districtId: "district-1",
    },
    images: ["before1.jpg"],
    districtId: "district-1",
    assignedTo: "worker-1",
    assignedBy: "officer-1",
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    assignedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-4",
    progressPercentage: 75,
    worker: {
      employeeId: "worker-1",
      name: "John Smith",
      department: "Public Works",
      position: "Senior Technician",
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
    },
  },
  {
    id: "task-2",
    title: "Replace damaged park bench",
    description: "Install new bench to replace vandalized one in Central Park",
    category: "ParksAndRec",
    status: "Assigned",
    priority: "Low",
    location: {
      address: "Central Park, Section B",
      lat: 40.714,
      lng: -74.015,
      districtId: "district-1",
    },
    images: ["before2.jpg"],
    districtId: "district-1",
    assignedTo: "worker-2",
    assignedBy: "officer-1",
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    assignedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-5",
    worker: {
      employeeId: "worker-2",
      name: "Sarah Johnson",
      department: "Parks & Recreation",
      position: "Maintenance Worker",
      phone: "+1 (555) 234-5678",
      districtId: "district-1",
      stateId: "state-1",
      isVerified: true,
      currentStatus: "available",
      activeTasksCount: 1,
      completedTasksCount: 32,
      averageCompletionTime: 22.1,
      lastActivity: new Date(Date.now() - 15 * 60 * 1000),
      createdAt: new Date("2024-02-01"),
    },
  },
];

const mockCompletedTasks: (Issue & {
  worker?: WorkerProfile;
  completionPhotos?: string[];
})[] = [
  {
    id: "completed-1",
    title: "Repair sidewalk crack",
    description: "Fill and seal large crack in sidewalk on Oak Avenue",
    category: "PublicWorks",
    status: "Completed",
    priority: "Medium",
    location: {
      address: "654 Oak Avenue",
      lat: 40.7145,
      lng: -74.018,
      districtId: "district-1",
    },
    images: ["before3.jpg", "before4.jpg"],
    completionImages: ["after1.jpg", "after2.jpg"],
    completionNotes:
      "Crack has been filled with concrete patch and sealed. Area is safe for pedestrian traffic. Recommend monitoring for settling over next few weeks.",
    districtId: "district-1",
    assignedTo: "worker-3",
    assignedBy: "officer-1",
    completedBy: "worker-3",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    assignedAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-6",
    worker: {
      employeeId: "worker-3",
      name: "Mike Rodriguez",
      department: "Public Works",
      position: "Field Technician",
      phone: "+1 (555) 345-6789",
      districtId: "district-1",
      stateId: "state-1",
      isVerified: true,
      currentStatus: "available",
      activeTasksCount: 0,
      completedTasksCount: 28,
      averageCompletionTime: 19.8,
      lastActivity: new Date(Date.now() - 45 * 60 * 1000),
      createdAt: new Date("2024-01-25"),
    },
  },
  {
    id: "completed-2",
    title: "Clean storm drain blockage",
    description: "Remove debris blocking storm drain causing flooding",
    category: "Utilities",
    status: "Completed",
    priority: "High",
    location: {
      address: "987 Maple Street",
      lat: 40.715,
      lng: -74.02,
      districtId: "district-1",
    },
    images: ["before5.jpg"],
    completionImages: ["after3.jpg", "after4.jpg", "after5.jpg"],
    completionNotes:
      "Storm drain cleared of leaves and debris. Water flow restored to normal. Installed temporary grate to prevent future blockages.",
    districtId: "district-1",
    assignedTo: "worker-4",
    assignedBy: "officer-1",
    completedBy: "worker-4",
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
    assignedAt: new Date(Date.now() - 16 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updatedAt: new Date(),
    userId: "citizen-7",
    worker: {
      employeeId: "worker-4",
      name: "Lisa Chen",
      department: "Utilities",
      position: "Maintenance Specialist",
      phone: "+1 (555) 456-7890",
      districtId: "district-1",
      stateId: "state-1",
      isVerified: true,
      currentStatus: "available",
      activeTasksCount: 0,
      completedTasksCount: 41,
      averageCompletionTime: 16.3,
      lastActivity: new Date(Date.now() - 60 * 60 * 1000),
      createdAt: new Date("2024-01-10"),
    },
  },
];

const mockWorkers: WorkerProfile[] = [
  {
    employeeId: "worker-1",
    name: "John Smith",
    department: "Public Works",
    position: "Senior Technician",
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
  },
  {
    employeeId: "worker-2",
    name: "Sarah Johnson",
    department: "Parks & Recreation",
    position: "Maintenance Worker",
    phone: "+1 (555) 234-5678",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 1,
    completedTasksCount: 32,
    averageCompletionTime: 22.1,
    lastActivity: new Date(Date.now() - 15 * 60 * 1000),
    createdAt: new Date("2024-02-01"),
  },
  {
    employeeId: "worker-3",
    name: "Mike Rodriguez",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 345-6789",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 0,
    completedTasksCount: 28,
    averageCompletionTime: 19.8,
    lastActivity: new Date(Date.now() - 45 * 60 * 1000),
    createdAt: new Date("2024-01-25"),
  },
  {
    employeeId: "worker-4",
    name: "Lisa Chen",
    department: "Utilities",
    position: "Maintenance Specialist",
    phone: "+1 (555) 456-7890",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 0,
    completedTasksCount: 41,
    averageCompletionTime: 16.3,
    lastActivity: new Date(Date.now() - 60 * 60 * 1000),
    createdAt: new Date("2024-01-10"),
  },
];

export default function DistrictIssuesPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [newReports, setNewReports] = useState<Issue[]>(mockNewReports);
  const [activeTasks, setActiveTasks] =
    useState<
      (Issue & { worker?: WorkerProfile; progressPercentage?: number })[]
    >(mockActiveTasks);
  const [completedTasks, setCompletedTasks] =
    useState<
      (Issue & { worker?: WorkerProfile; completionPhotos?: string[] })[]
    >(mockCompletedTasks);
  const [workers] = useState<WorkerProfile[]>(mockWorkers);

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  const [notifiedHighPriority, setNotifiedHighPriority] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    if (!loading && (!user || role !== "district_officer")) {
      router.push("/login");
    }
  }, [user, role, loading, router]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setPageLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Effect to detect and notify about new high-priority issues
  useEffect(() => {
    const highPriorityIssues = newReports.filter(
      (report) =>
        (report.priority === "High" || report.priority === "Critical") &&
        !notifiedHighPriority.has(report.id)
    );

    if (highPriorityIssues.length > 0) {
      highPriorityIssues.forEach((issue) => {
        InternalNotificationService.notifyUser(
          "current-officer", // In real app, get from auth context
          "high_priority_issue",
          issue
        );
      });

      // Add to notified set to prevent duplicate notifications
      setNotifiedHighPriority(
        (prev) => new Set([...prev, ...highPriorityIssues.map((i) => i.id)])
      );

      toast({
        title: "High Priority Alert",
        description: `${highPriorityIssues.length} new high-priority issue(s) reported.`,
        variant: "destructive",
      });
    }
  }, [newReports, notifiedHighPriority, toast]);

  const handleViewReport = (reportId: string) => {
    toast({
      title: "View Report",
      description: `Opening detailed view for report ${reportId}`,
    });
  };

  const handleAssignTask = (reportId: string) => {
    const report = newReports.find((r) => r.id === reportId);
    if (report) {
      setSelectedIssue(report);
      setAssignmentModalOpen(true);
    }
  };

  const handleViewLocation = (reportId: string) => {
    toast({
      title: "View Location",
      description: `Opening map view for report ${reportId}`,
    });
  };

  const handleTaskAssignment = (
    issueId: string,
    workerId: string,
    priority: IssuePriority,
    notes?: string,
    deadline?: Date
  ) => {
    const worker = workers.find((w) => w.employeeId === workerId);
    const issue = newReports.find((r) => r.id === issueId);

    if (issue && worker) {
      // Move from new reports to active tasks
      const assignedTask = {
        ...issue,
        status: "Assigned" as IssueStatus,
        priority,
        assignedTo: workerId,
        assignedBy: "current-officer", // In a real app, get from auth context
        assignedAt: new Date(),
        worker,
      };

      setNewReports((prev) => prev.filter((r) => r.id !== issueId));
      setActiveTasks((prev) => [...prev, assignedTask]);

      toast({
        title: "Task Assigned",
        description: `Task "${issue.title}" assigned to ${worker.name}`,
      });

      // Notify worker of new assignment
      InternalNotificationService.notifyUser(
        workerId,
        "new_issue_assigned",
        assignedTask
      );
    }
  };

  const handleViewTask = (taskId: string) => {
    toast({
      title: "View Task",
      description: `Opening detailed view for task ${taskId}`,
    });
  };

  const handleMessageWorker = (workerId: string) => {
    const worker = workers.find((w) => w.employeeId === workerId);
    toast({
      title: "Message Worker",
      description: `Opening message interface for ${worker?.name || "worker"}`,
    });
  };

  const handleUpdateTaskStatus = (taskId: string, status: IssueStatus) => {
    let updatedTask: Issue | undefined;

    setActiveTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          updatedTask = { ...task, status, updatedAt: new Date() };
          return updatedTask;
        }
        return task;
      })
    );

    toast({
      title: "Task Updated",
      description: `Task status updated to ${status}`,
    });

    // If task is completed, move it to the verification queue and notify officer
    if (status === "Completed" && updatedTask) {
      const completedTask = {
        ...updatedTask,
        completedAt: new Date(),
        completedBy: updatedTask.assignedTo,
      };

      setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
      setCompletedTasks((prev) => [...prev, completedTask]);

      InternalNotificationService.notifyUser(
        "current-officer", // In real app, get from auth context
        "issue_completed_for_verification",
        completedTask,
        { workerName: completedTask.worker?.name || "A worker" }
      );

      toast({
        title: "Task Ready for Verification",
        description: `Task "${completedTask.title}" is now ready for verification.`,
      });
    }
  };

  const handleReassignTask = (taskId: string) => {
    const task = activeTasks.find((t) => t.id === taskId);
    if (task) {
      setSelectedIssue(task);
      setAssignmentModalOpen(true);
    }
  };

  const handleApproveTask = (taskId: string, notes?: string) => {
    const task = completedTasks.find((t) => t.id === taskId);
    if (task) {
      setCompletedTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast({
        title: "Task Approved",
        description: `Task "${task.title}" has been approved and closed`,
      });
    }
  };

  const handleRejectTask = (
    taskId: string,
    reason: string,
    feedback: string
  ) => {
    const task = completedTasks.find((t) => t.id === taskId);
    if (task && task.assignedTo) {
      // Move back to active tasks with "Assigned" status
      const rejectedTask = {
        ...task,
        status: "Assigned" as IssueStatus,
        verificationNotes: `Rejected: ${reason}. ${feedback}`,
        completedAt: undefined,
        completedBy: undefined,
        completionImages: undefined,
        completionNotes: undefined,
      };

      setCompletedTasks((prev) => prev.filter((t) => t.id !== taskId));
      setActiveTasks((prev) => [...prev, rejectedTask]);

      toast({
        title: "Task Rejected",
        description: `Task "${task.title}" has been rejected and worker notified`,
        variant: "destructive",
      });
      
      // Notify worker of rejection
      InternalNotificationService.notifyUser(
        task.assignedTo,
        "issue_rework_required",
        rejectedTask,
        { reason, feedback }
      );
    }
  };

  const handleRequestRework = (taskId: string, feedback: string) => {
    const task = completedTasks.find((t) => t.id === taskId);
    if (task && task.assignedTo) {
      // Move back to active tasks with "In Progress" status
      const reworkTask = {
        ...task,
        status: "In Progress" as IssueStatus,
        verificationNotes: `Rework requested: ${feedback}`,
        completedAt: undefined,
        completedBy: undefined,
      };

      setCompletedTasks((prev) => prev.filter((t) => t.id !== taskId));
      setActiveTasks((prev) => [...prev, reworkTask]);

      toast({
        title: "Rework Requested",
        description: `Rework requested for "${task.title}". Worker has been notified.`,
      });

      // Notify worker that rework is needed
      InternalNotificationService.notifyUser(
        task.assignedTo,
        "issue_rework_required",
        reworkTask,
        { feedback }
      );
    }
  };

  const handleViewTaskDetails = (taskId: string) => {
    toast({
      title: "View Task Details",
      description: `Opening detailed view for task ${taskId}`,
    });
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user || role !== "district_officer") {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Issue Management</h1>
        <p className="text-muted-foreground">
          Manage citizen reports, assign tasks, and verify completed work
        </p>
      </div>

      <Tabs defaultValue="new-reports" className="space-y-6">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-4">
          <TabsTrigger value="new-reports" className="flex items-center gap-2">
            New Reports
            {newReports.length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] h-5 flex items-center justify-center">
                {newReports.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="active-tasks" className="flex items-center gap-2">
            Active Tasks
            {activeTasks.length > 0 && (
              <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] h-5 flex items-center justify-center">
                {activeTasks.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="verification" className="flex items-center gap-2">
            Verification
            {completedTasks.length > 0 && (
              <span className="bg-green-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] h-5 flex items-center justify-center">
                {completedTasks.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all-tasks">All Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="new-reports">
          <NewReportsQueue
            reports={newReports}
            loading={pageLoading}
            onViewReport={handleViewReport}
            onAssignTask={handleAssignTask}
            onViewLocation={handleViewLocation}
          />
        </TabsContent>

        <TabsContent value="active-tasks">
          <ActiveTasksBoard
            tasks={activeTasks}
            workers={workers}
            loading={pageLoading}
            onViewTask={handleViewTask}
            onMessageWorker={handleMessageWorker}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onReassignTask={handleReassignTask}
          />
        </TabsContent>

        <TabsContent value="verification">
          <EnhancedVerificationPanel
            completedTasks={completedTasks}
            loading={pageLoading}
            onApproveTask={handleApproveTask}
            onRejectTask={handleRejectTask}
            onRequestRework={handleRequestRework}
            onViewTaskDetails={handleViewTaskDetails}
            onMessageWorker={handleMessageWorker}
            currentOfficerId="current-officer" // In real app, get from auth context
          />
        </TabsContent>

        <TabsContent value="all-tasks">
          <div className="space-y-6">
            <ActiveTasksBoard
              tasks={[...activeTasks, ...completedTasks]}
              workers={workers}
              loading={pageLoading}
              onViewTask={handleViewTask}
              onMessageWorker={handleMessageWorker}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onReassignTask={handleReassignTask}
            />
          </div>
        </TabsContent>
      </Tabs>

      <TaskAssignmentModal
        isOpen={assignmentModalOpen}
        onClose={() => {
          setAssignmentModalOpen(false);
          setSelectedIssue(null);
        }}
        issue={selectedIssue}
        availableWorkers={workers.filter(
          (w) => w.currentStatus === "available" || w.activeTasksCount < 3
        )}
        onAssignTask={handleTaskAssignment}
      />
    </div>
  );
}
