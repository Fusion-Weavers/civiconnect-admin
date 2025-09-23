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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <span>Priority Issues</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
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
        </CardContent>
      </Card>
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span>Priority Issues</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Great work! No high-priority issues requiring immediate attention.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <span>Priority Issues</span>
          </div>
          <div className="flex items-center space-x-2">
            {criticalCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {criticalCount} Critical
              </Badge>
            )}
            {highCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {highCount} High
              </Badge>
            )}
            {unassignedCount > 0 && (
              <Badge variant="outline" className="text-xs">
                {unassignedCount} Unassigned
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Summary Alert */}
        {(criticalCount > 0 || unassignedCount > 3) && (
          <Alert className="mb-4 border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              {criticalCount > 0 && (
                <span className="font-medium">
                  {criticalCount} critical issue{criticalCount > 1 ? "s" : ""}{" "}
                  require immediate attention.
                </span>
              )}
              {criticalCount > 0 && unassignedCount > 3 && <span> </span>}
              {unassignedCount > 3 && (
                <span>
                  {unassignedCount} issues are unassigned and may need worker
                  allocation.
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}

        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-3">
            {displayedIssues.map((issue) => (
              <div
                key={issue.id}
                className={`border rounded-lg p-3 hover:shadow-sm transition-shadow ${
                  issue.escalationLevel === "critical"
                    ? "border-red-200 bg-red-50"
                    : issue.escalationLevel === "elevated"
                    ? "border-orange-200 bg-orange-50"
                    : "border-gray-200"
                }`}
              >
                {/* Issue Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">
                      {issue.title}
                    </h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge
                        variant={getPriorityColor(issue.priority) as any}
                        className="text-xs"
                      >
                        {issue.priority}
                      </Badge>
                      {issue.escalationLevel &&
                        issue.escalationLevel !== "normal" && (
                          <div
                            className={`flex items-center space-x-1 px-2 py-1 rounded text-xs border ${getEscalationColor(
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
                <div className="space-y-1 text-xs text-gray-600 mb-3">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate">{issue.location.address}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      Reported{" "}
                      {formatDistanceToNow(issue.createdAt, {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  {issue.timeToDeadline && issue.timeToDeadline < 24 && (
                    <div className="flex items-center space-x-1 text-red-600">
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
                  <div className="text-xs">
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

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs h-7"
                      onClick={() => onViewIssue?.(issue.id)}
                    >
                      View
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                    {!issue.assignedTo && (
                      <Button
                        size="sm"
                        className="text-xs h-7"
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
      </CardContent>
    </Card>
  );
}
