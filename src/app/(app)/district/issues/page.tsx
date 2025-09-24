"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  NewReportsQueue,
  TaskAssignmentModal,
  ActiveTasksBoard,
  EnhancedVerificationPanel,
} from "@/components/district-officer";
import { Issue, WorkerProfile } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DistrictDataService } from "@/lib/district-data-service";
import { ReportMigrationButton } from "@/components/report-migration-button";
import { cn } from "@/lib/utils";

const StyledTabsList = ({ children, ...props }: React.ComponentProps<typeof TabsList>) => (
  <TabsList
    className="h-auto rounded-xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-1.5 grid w-full grid-cols-1 md:grid-cols-3 border dark:border-transparent"
    {...props}
  >
    {children}
  </TabsList>
);

const StyledTabsTrigger = ({ children, count, ...props }: React.ComponentProps<typeof TabsTrigger> & { count: number }) => (
  <TabsTrigger
    {...props}
    className="flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-md"
  >
    {children}
    {count > 0 && (
      <span className={cn( "text-white text-xs rounded-full h-5 w-5 flex items-center justify-center",
        props.value === "new-reports" && "bg-red-500",
        props.value === "active-tasks" && "bg-blue-500",
        props.value === "verification" && "bg-green-500"
      )}>
        {count}
      </span>
    )}
  </TabsTrigger>
);

export default function DistrictIssuesPage() {
  const { user } = useAuth();
  const [newReports, setNewReports] = useState<Issue[]>([]);
  const [activeTasks, setActiveTasks] = useState<(Issue & { worker?: WorkerProfile })[]>([]);
  const [completedTasks, setCompletedTasks] = useState<(Issue & { worker?: WorkerProfile })[]>([]);
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
        if (!user?.districtId) return;
        setPageLoading(true);
        try {
            const [allIssues, allWorkers] = await Promise.all([
                DistrictDataService.getDistrictIssues(user.districtId),
                DistrictDataService.getDistrictWorkers(user.districtId)
            ]);
            setNewReports(allIssues.filter(i => i.status === "Reported"));
            setActiveTasks(allIssues.filter(i => i.status === "Assigned" || i.status === "In Progress"));
            setCompletedTasks(allIssues.filter(i => i.status === "Completed"));
            setWorkers(allWorkers);
        } catch (e) { console.error(e) } 
        finally { setPageLoading(false); }
    };
    if (user?.districtId) loadData();
  }, [user]);
  
  const handleAssignTask = (reportId: string) => {
    const report = newReports.find((r) => r.id === reportId);
    if (report) { setSelectedIssue(report); setAssignmentModalOpen(true); }
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white drop-shadow-lg">Issue Management</h1>
          <p className="text-muted-foreground mt-2">Manage citizen reports, assign tasks, and verify completed work</p>
        </div>
        <ReportMigrationButton districtId={user?.districtId} onMigrationComplete={() => {}} />
      </div>

      <Tabs defaultValue="new-reports">
        <StyledTabsList>
          <StyledTabsTrigger value="new-reports" count={newReports.length}>New Reports</StyledTabsTrigger>
          <StyledTabsTrigger value="active-tasks" count={activeTasks.length}>Active Tasks</StyledTabsTrigger>
          <StyledTabsTrigger value="verification" count={completedTasks.length}>Verification</StyledTabsTrigger>
        </StyledTabsList>

        <TabsContent value="new-reports" className="mt-6">
          <NewReportsQueue reports={newReports} loading={pageLoading} onViewReport={() => {}} onAssignTask={handleAssignTask} />
        </TabsContent>
        <TabsContent value="active-tasks" className="mt-6">
          <ActiveTasksBoard tasks={activeTasks} workers={workers} loading={pageLoading} onViewTask={() => {}} onMessageWorker={() => {}} onUpdateTaskStatus={() => {}} onReassignTask={() => {}} />
        </TabsContent>
        <TabsContent value="verification" className="mt-6">
           <EnhancedVerificationPanel completedTasks={completedTasks} loading={pageLoading} onApproveTask={() => {}} onRejectTask={() => {}} onRequestRework={() => {}} onViewTaskDetails={() => {}} onMessageWorker={() => {}} currentOfficerId="current-officer" />
        </TabsContent>
      </Tabs>

      <TaskAssignmentModal isOpen={assignmentModalOpen} onClose={() => setAssignmentModalOpen(false)} issue={selectedIssue} availableWorkers={workers} onAssignTask={() => {}} />
    </div>
  );
}