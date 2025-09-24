"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";

interface DistrictMetrics {
  totalWorkers: number;
  availableWorkers: number;
  activeIssues: number;
  completionRate: number;
  pendingVerification: number;
  completedToday: number;
  trend: "up" | "down" | "stable";
}

interface DistrictOverviewCardsProps {
  metrics: DistrictMetrics;
  loading?: boolean;
}

export function DistrictOverviewCards({
  metrics,
  loading = false,
}: DistrictOverviewCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </CardTitle>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up":
        return "text-green-600";
      case "down":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return "↗";
      case "down":
        return "↘";
      default:
        return "→";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
      {/* District Workers */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col items-center py-6 px-4 min-h-[200px] flex-1">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 to-green-500"></div>
        <Users className="h-8 w-8 text-emerald-500 mb-2" />
        <span className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1 text-center">District Workers</span>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">{metrics.totalWorkers}</div>
        <Badge variant="default" className="bg-emerald-500/90 text-white text-sm px-3 py-1 rounded-full mb-1">
          {metrics.availableWorkers} available
        </Badge>
      </div>

      {/* Active Issues */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col items-center py-6 px-4 min-h-[200px] flex-1">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-400 to-orange-400"></div>
        <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
        <span className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1 text-center">Active Issues</span>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">{metrics.activeIssues}</div>
        <span className="text-md text-gray-500 dark:text-gray-400 mb-1 text-center">{metrics.completedToday} completed today</span>
      </div>

      {/* Completion Rate */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col items-center py-6 px-4 min-h-[200px] flex-1">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
        <TrendingUp className="h-8 w-8 text-indigo-500 mb-2" />
        <span className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1 text-center">Completion Rate</span>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">{metrics.completionRate.toFixed(1)}%</div>
        <span className={`text-md mb-1 text-center ${getTrendColor(metrics.trend)}`}>{getTrendIcon(metrics.trend)} vs last week</span>
      </div>

      {/* Pending Verification */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col items-center py-6 px-4 min-h-[200px] flex-1">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-gray-400 to-green-400"></div>
        <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
        <span className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1 text-center">Pending Verification</span>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">{metrics.pendingVerification}</div>
        <span className="text-md text-gray-500 dark:text-gray-400 mb-1 text-center">{metrics.pendingVerification > 5 ? "High priority" : "Normal"}</span>
      </div>
    </div>
  );
}
