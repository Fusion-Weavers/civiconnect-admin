"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  Clock,
  MapPin,
  ArrowRight,
  Zap,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { Issue } from "@/lib/types";

interface PriorityIssue extends Issue {
  urgencyScore?: number; // 1-10 scale
  escalationLevel?: "normal" | "elevated" | "critical";
  timeToDeadline?: number; // hours remaining
}

interface PriorityIssuesAlertProps {
  issues: PriorityIssue[];
  loading?: boolean;
  onViewIssue?: (issueId: string) => void;
  onAssignIssue?: (issueId: string) => void;
  maxDisplayed?: number;
}

export function PriorityIssuesAlert({
  issues,
  loading = false,
  onViewIssue,
  onAssignIssue,
  maxDisplayed = 5,
}: PriorityIssuesAlertProps) {
  if (loading) {
    return (
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          <span className="text-xl font-bold">Priority Issues</span>
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="border rounded-lg p-3 animate-pulse">
            <div className="flex items-start justify-between mb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-5 bg-gray-200 rounded w-16"></div>
            </div>
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "destructive";
      case "High":
        return "destructive";
      case "Medium":
        return "default";
      case "Low":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getEscalationColor = (level?: string) => {
    switch (level) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "elevated":
        return "text-orange-600 bg-orange-50 border-orange-200";
      default:
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
    }
  };

  const getEscalationIcon = (level?: string) => {
    switch (level) {
      case "critical":
        return <Zap className="h-4 w-4" />;
      case "elevated":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  // Sort issues by priority and urgency
  const sortedIssues = [...issues].sort((a, b) => {
    const priorityOrder = { Critical: 4, High: 3, Medium: 2, Low: 1 };
    const aPriority =
      priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
    const bPriority =
      priorityOrder[b.priority as keyof typeof priorityOrder] || 0;

    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }

    return (b.urgencyScore || 0) - (a.urgencyScore || 0);
  });

  const displayedIssues = sortedIssues.slice(0, maxDisplayed);
  const criticalCount = issues.filter((i) => i.priority === "Critical").length;
  const highCount = issues.filter((i) => i.priority === "High").length;
  const unassignedCount = issues.filter((i) => !i.assignedTo).length;

  if (issues.length === 0) {
    return (
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <CheckCircle className="h-5 w-5 text-green-500" />
          <span className="text-xl font-bold">Priority Issues</span>
        </div>
        <div className="border-green-200 bg-green-50 border rounded-lg p-4 flex items-center">
          <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
          <span className="text-green-800">Great work! No high-priority issues requiring immediate attention.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-gradient-to-r from-orange-400 to-red-400 rounded-lg shadow">
            <AlertTriangle className="h-5 w-5 text-white" />
          </span>
          <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Priority Issues</span>
        </div>
        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <Badge variant="destructive" className="text-sm">
              {criticalCount} Critical
            </Badge>
          )}
          {highCount > 0 && (
            <Badge variant="destructive" className="text-sm">
              {highCount} High
            </Badge>
          )}
          {unassignedCount > 0 && (
            <Badge variant="outline" className="text-sm">
              {unassignedCount} Unassigned
            </Badge>
          )}
        </div>
      </div>
      {/* Summary Alert */}
      {(criticalCount > 0 || unassignedCount > 3) && (
        <div className="mb-4 border-orange-200 bg-orange-50 border rounded-xl p-4 flex items-center shadow-sm">
          <AlertTriangle className="h-4 w-4 text-orange-600 mr-2" />
          <span className="text-orange-800">
            {criticalCount > 0 && (
              <span className="font-medium">
                {criticalCount} critical issue{criticalCount > 1 ? "s" : ""} require immediate attention.
              </span>
            )}
            {criticalCount > 0 && unassignedCount > 3 && <span> </span>}
            {unassignedCount > 3 && (
              <span>
                {unassignedCount} issues are unassigned and may need worker allocation.
              </span>
            )}
          </span>
        </div>
      )}
      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-6">
          {displayedIssues.map((issue) => (
            <div
              key={issue.id}
              className={`border rounded-xl p-6 hover:shadow-xl transition-shadow ${
                issue.escalationLevel === "critical"
                  ? "border-red-200 bg-red-50/70"
                  : issue.escalationLevel === "elevated"
                  ? "border-orange-200 bg-orange-50/70"
                  : "border-gray-200 bg-white/80 dark:bg-slate-900/80"
              }`}
            >
              {/* Issue Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-lg truncate text-slate-800 dark:text-slate-100 mb-2">
                    {issue.title}
                  </h4>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge
                      variant={getPriorityColor(issue.priority) as any}
                      className="text-xs px-3 py-1 rounded-full"
                    >
                      {issue.priority}
                    </Badge>
                    {issue.escalationLevel &&
                      issue.escalationLevel !== "normal" && (
                        <div
                          className={`flex items-center gap-1 px-3 py-1 rounded text-xs border ${getEscalationColor(
                            issue.escalationLevel
                          )}`}
                        >
                          {getEscalationIcon(issue.escalationLevel)}
                          <span className="capitalize">
                            {issue.escalationLevel}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              </div>
              {/* Issue Details */}
              <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300 mb-3">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{issue.location.address}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-5 w-3" />
                  <span>
                    Reported {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                  </span>
                </div>
                {issue.timeToDeadline && issue.timeToDeadline < 24 && (
                  <div className="flex items-center gap-1 text-red-600">
                    <AlertTriangle className="h-3 w-3" />
                    <span className="font-medium">
                      {issue.timeToDeadline < 1
                        ? "Deadline passed"
                        : `${Math.round(issue.timeToDeadline)}h to deadline`}
                    </span>
                  </div>
                )}
              </div>
              {/* Status and Actions */}
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  {issue.assignedTo ? (
                    <span className="text-green-600 font-medium">
                      Assigned • {issue.status}
                    </span>
                  ) : (
                    <span className="text-orange-600 font-medium">
                      Unassigned
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-sm h-9 px-4 rounded-lg border-2 border-blue-300 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-600 dark:hover:border-blue-500 dark:hover:bg-blue-800 transition-all duration-200"
                    onClick={() => onViewIssue?.(issue.id)}
                  >
                    View
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                  {!issue.assignedTo && (
                    <Button
                      size="sm"
                      className="text-sm h-9  px-6 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-md hover:shadow-lg transition-all duration-200"
                      onClick={() => onAssignIssue?.(issue.id)}
                    >
                      Assign
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      {issues.length > maxDisplayed && (
        <div className="mt-4 text-center">
          <Button variant="outline" size="sm">
            View all {issues.length} priority issues
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
