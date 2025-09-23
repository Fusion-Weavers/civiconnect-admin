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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* District Workers */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            District Workers
          </CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{metrics.totalWorkers}</div>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <Badge
              variant={metrics.availableWorkers > 0 ? "default" : "secondary"}
              className="text-xs"
            >
              {metrics.availableWorkers} available
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Active Issues */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Issues</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{metrics.activeIssues}</div>
          <p className="text-xs text-muted-foreground">
            {metrics.completedToday} completed today
          </p>
        </CardContent>
      </Card>

      {/* Completion Rate */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {metrics.completionRate.toFixed(1)}%
          </div>
          <p className={`text-xs ${getTrendColor(metrics.trend)}`}>
            {getTrendIcon(metrics.trend)} vs last week
          </p>
        </CardContent>
      </Card>

      {/* Pending Verification */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Pending Verification
          </CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {metrics.pendingVerification}
          </div>
          <p className="text-xs text-muted-foreground">
            {metrics.pendingVerification > 5 ? "High priority" : "Normal"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
