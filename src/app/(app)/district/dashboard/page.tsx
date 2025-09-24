"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { withRoleProtection } from "@/components/app-integration";
import {
  DistrictOverviewCards,
  WorkerStatusGrid,
  PriorityIssuesAlert,
} from "@/components/district-officer";
import { WorkerProfile, Issue } from "@/lib/types";
import { DistrictDataService, DistrictMetrics } from "@/lib/district-data-service";

function DistrictDashboardContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DistrictMetrics>({
    totalWorkers: 0, availableWorkers: 0, activeIssues: 0,
    completionRate: 0, pendingVerification: 0, completedToday: 0, trend: "stable",
  });
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [priorityIssues, setPriorityIssues] = useState<Issue[]>([]);

  useEffect(() => {
    if (!user?.districtId) { setLoading(false); return; }
    const loadAllData = async () => {
        setLoading(true);
        try {
            const [mets, wrkrs, issues] = await Promise.all([
                DistrictDataService.getDistrictMetrics(user.districtId!),
                DistrictDataService.getDistrictWorkers(user.districtId!),
                DistrictDataService.getPriorityIssues(user.districtId!),
            ]);
            setMetrics(mets); setWorkers(wrkrs); setPriorityIssues(issues);
        } catch (error) {
            toast({ title: "Error loading data", variant: "destructive" });
        } finally { setLoading(false); }
    };
    loadAllData();
  }, [user, toast]);

  if (!user) return <div className="p-6">Loading User...</div>

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white drop-shadow-lg">
          District Officer Dashboard
        </h1>
      </div>

      <DistrictOverviewCards metrics={metrics} loading={loading} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <PriorityIssuesAlert issues={priorityIssues} loading={loading} />
        </div>
        <div className="lg:col-span-3">
          <WorkerStatusGrid workers={workers} loading={loading} />
        </div>
      </div>
    </div>
  );
}

export default withRoleProtection(DistrictDashboardContent, ["district_officer"], "DistrictDashboard");