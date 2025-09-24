"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DistrictMetrics } from "@/lib/district-data-service";
import { Users, AlertCircle, TrendingUp, CheckCircle, LucideIcon } from 'lucide-react';

function StatCard({ title, value, icon: Icon, description, isLoading }: { title: string; value: string; icon: LucideIcon; description: string; isLoading: boolean; }) {
  return (
    <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100 drop-shadow-sm">{title}</CardTitle>
        <span className="rounded-full bg-gradient-to-tr from-teal-400 to-blue-400 p-2 shadow-md">
          <Icon className="h-5 w-5 text-white" />
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-12" />
            <Skeleton className="h-4 w-32 mt-1" />
          </>
        ) : (
          <>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white drop-shadow-md">{value}</div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function DistrictOverviewCards({ metrics, loading }: { metrics: DistrictMetrics; loading?: boolean }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <StatCard title="District Workers" value={metrics.totalWorkers.toString()} icon={Users} description={`${metrics.availableWorkers} available`} isLoading={loading} />
      <StatCard title="Active Issues" value={metrics.activeIssues.toString()} icon={AlertCircle} description={`${metrics.completedToday} completed today`} isLoading={loading} />
      <StatCard title="Completion Rate" value={`${metrics.completionRate.toFixed(1)}%`} icon={TrendingUp} description="vs last week" isLoading={loading} />
      <StatCard title="Pending Verification" value={metrics.pendingVerification.toString()} icon={CheckCircle} description="Awaiting officer review" isLoading={loading} />
    </div>
  );
}