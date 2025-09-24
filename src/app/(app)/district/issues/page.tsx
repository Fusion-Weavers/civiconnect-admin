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
import { DistrictDataService } from "@/lib/district-data-service";
import { ReportMigrationButton } from "@/components/report-migration-button";

export default function DistrictIssuesPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [newReports, setNewReports] = useState<Issue[]>([]);
  const [activeTasks, setActiveTasks] = useState<
    (Issue & { worker?: WorkerProfile; progressPercentage?: number })[]
  >([]);
  const [completedTasks, setCompletedTasks] = useState<
    (Issue & { worker?: WorkerProfile; completionPhotos?: string[] })[]
  >([]);
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);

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

  // Load Firebase data
  useEffect(() => {
    const loadData = async () => {
      if (!user?.districtId) return;

      setPageLoading(true);
      try {
        // Load all issues and workers in parallel
        const [allIssues, allWorkers] = await Promise.all([
          DistrictDataService.getDistrictIssues(user.districtId),
          DistrictDataService.getDistrictWorkers(user.districtId)
        ]);

        // Categorize issues by status
        const newReportsData = allIssues.filter(issue =>
          issue.status === "Reported" || !issue.status
        );

        const activeTasksData = allIssues.filter(issue =>
          issue.status === "Assigned" || issue.status === "In Progress"
        );

        const completedTasksData = allIssues.filter(issue =>
          issue.status === "Completed"
        );

        // Enhance active and completed tasks with worker data
        const enhancedActiveTasks = activeTasksData.map(task => {
          const worker = allWorkers.find(w => w.employeeId === task.assignedTo);
          return {
            ...task,
            worker,
            progressPercentage: task.status === "In Progress" ? Math.floor(Math.random() * 50 + 25) : 0
          };
        });

        const enhancedCompletedTasks = completedTasksData.map(task => {
          const worker = allWorkers.find(w => w.employeeId === task.assignedTo);
          return {
            ...task,
            worker,
            completionPhotos: task.completionImages || []
          };
        });

        setNewReports(newReportsData);
        setActiveTasks(enhancedActiveTasks);
        setCompletedTasks(enhancedCompletedTasks);
        setWorkers(allWorkers);

      } catch (error) {
        console.error("Error loading issues data:", error);
        toast({
          title: "Error",
          description: "Failed to load issues data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setPageLoading(false);
      }
    };

    if (user && role === "district_officer" && user.districtId) {
      loadData();
    }
  }, [user, role, toast]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user?.districtId) return;

    const unsubscribe = DistrictDataService.subscribeToIssues(
      user.districtId,
      (updatedIssues) => {
        // Categorize updated issues
        const newReportsData = updatedIssues.filter(issue =>
          issue.status === "Reported" || !issue.status
        );

        const activeTasksData = updatedIssues.filter(issue =>
          issue.status === "Assigned" || issue.status === "In Progress"
        );

        const completedTasksData = updatedIssues.filter(issue =>
          issue.status === "Completed"
        );

        setNewReports(newReportsData);

        // For active and completed tasks, preserve worker data
        setActiveTasks(prev => {
          return activeTasksData.map(task => {
            const existingTask = prev.find(t => t.id === task.id);
            return {
              ...task,
              worker: existingTask?.worker,
              progressPercentage: existingTask?.progressPercentage || 0
            };
          });
        });

        setCompletedTasks(prev => {
          return completedTasksData.map(task => {
            const existingTask = prev.find(t => t.id === task.id);
            return {
              ...task,
              worker: existingTask?.worker,
              completionPhotos: task.completionImages || []
            };
          });
        });
      }
    );

    return () => unsubscribe();
  }, [user?.districtId]);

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

  const handleTaskAssignment = async (
    issueId: string,
    workerId: string,
    priority: IssuePriority,
    notes?: string,
    deadline?: Date
  ) => {
    try {
      const success = await DistrictDataService.assignIssueToWorker(
        issueId,
        workerId,
        user?.id || "current-officer",
        priority,
        notes,
        deadline
      );

      if (success) {
        const worker = workers.find((w) => w.employeeId === workerId);
        const issue = newReports.find((r) => r.id === issueId);

        if (issue && worker) {
          // Move from new reports to active tasks locally (real-time listener will sync)
          const assignedTask = {
            ...issue,
            status: "Assigned" as IssueStatus,
            priority,
            assignedTo: workerId,
            assignedBy: user?.id || "current-officer",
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
      } else {
        toast({
          title: "Assignment Failed",
          description: "Failed to assign task. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error assigning task:", error);
      toast({
        title: "Error",
        description: "An error occurred while assigning the task.",
        variant: "destructive",
      });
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

  const handleUpdateTaskStatus = async (taskId: string, status: IssueStatus) => {
    try {
      const success = await DistrictDataService.updateIssueStatus(
        taskId,
        status,
        user?.id || "current-officer"
      );

      if (success) {
        let updatedTask: (Issue & { worker?: WorkerProfile }) | undefined;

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
            completedBy: updatedTask.assignedTo as string,
            completionPhotos: updatedTask.completionImages || []
          };

          setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
          setCompletedTasks((prev) => [...prev, completedTask]);

          InternalNotificationService.notifyUser(
            user?.id || "current-officer",
            "issue_completed_for_verification",
            completedTask,
            { workerName: updatedTask.worker?.name || "A worker" }
          );

          toast({
            title: "Task Ready for Verification",
            description: `Task "${completedTask.title}" is now ready for verification.`,
          });
        }
      } else {
        toast({
          title: "Update Failed",
          description: "Failed to update task status. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating task status:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating the task.",
        variant: "destructive",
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

  const handleApproveTask = async (taskId: string, notes?: string) => {
    try {
      const success = await DistrictDataService.updateIssueStatus(
        taskId,
        "Verified",
        user?.id || "current-officer",
        notes
      );

      if (success) {
        const task = completedTasks.find((t) => t.id === taskId);
        if (task) {
          setCompletedTasks((prev) => prev.filter((t) => t.id !== taskId));
          toast({
            title: "Task Approved",
            description: `Task "${task.title}" has been approved and closed`,
          });
        }
      } else {
        toast({
          title: "Approval Failed",
          description: "Failed to approve task. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error approving task:", error);
      toast({
        title: "Error",
        description: "An error occurred while approving the task.",
        variant: "destructive",
      });
    }
  };

  const getWorkerIdFromAssignment = (assignedTo: string | { departmentId: string; workerId?: string } | undefined): string | undefined => {
    if (typeof assignedTo === 'string') {
      return assignedTo;
    } else if (assignedTo && typeof assignedTo === 'object') {
      return assignedTo.workerId;
    }
    return undefined;
  };

  const handleRejectTask = async (
    taskId: string,
    reason: string,
    feedback: string
  ) => {
    try {
      const task = completedTasks.find((t) => t.id === taskId);
      if (!task) return;

      const success = await DistrictDataService.updateIssueStatus(
        taskId,
        "Assigned",
        user?.id || "current-officer",
        `Rejected: ${reason}. ${feedback}`
      );

      if (success) {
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
        const workerId = getWorkerIdFromAssignment(task.assignedTo);
        if (workerId) {
          InternalNotificationService.notifyUser(
            workerId,
            "issue_rework_required",
            rejectedTask,
            { reason, feedback }
          );
        }
      } else {
        toast({
          title: "Rejection Failed",
          description: "Failed to reject task. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error rejecting task:", error);
      toast({
        title: "Error",
        description: "An error occurred while rejecting the task.",
        variant: "destructive",
      });
    }
  };

  const handleRequestRework = async (taskId: string, feedback: string) => {
    try {
      const task = completedTasks.find((t) => t.id === taskId);
      if (!task) return;

      const success = await DistrictDataService.updateIssueStatus(
        taskId,
        "In Progress",
        user?.id || "current-officer",
        `Rework requested: ${feedback}`
      );

      if (success) {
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
        const workerId = getWorkerIdFromAssignment(task.assignedTo);
        if (workerId) {
          InternalNotificationService.notifyUser(
            workerId,
            "issue_rework_required",
            reworkTask,
            { feedback }
          );
        }
      } else {
        toast({
          title: "Rework Request Failed",
          description: "Failed to request rework. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error requesting rework:", error);
      toast({
        title: "Error",
        description: "An error occurred while requesting rework.",
        variant: "destructive",
      });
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
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Issue Management</h1>
          <p className="text-muted-foreground">
            Manage citizen reports, assign tasks, and verify completed work
          </p>
        </div>
        <div className="flex gap-2">
          <ReportMigrationButton
            districtId={user?.districtId}
            onMigrationComplete={() => {
              toast({
                title: "Migration Complete",
                description: "Reports have been migrated. Refreshing page...",
              });
              setTimeout(() => window.location.reload(), 1500);
            }}
          />
        </div>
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
