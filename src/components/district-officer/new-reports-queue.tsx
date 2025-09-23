"use client";

import { useState } from "react";
import { Issue, IssuePriority } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Clock, AlertTriangle, User, Camera } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface NewReportsQueueProps {
  reports: Issue[];
  loading?: boolean;
  onViewReport: (reportId: string) => void;
  onAssignTask: (reportId: string) => void;
  onViewLocation: (reportId: string) => void;
}

const priorityConfig = {
  Critical: { color: "destructive", icon: AlertTriangle, urgency: 4 },
  High: { color: "orange", icon: AlertTriangle, urgency: 3 },
  Medium: { color: "yellow", icon: Clock, urgency: 2 },
  Low: { color: "green", icon: Clock, urgency: 1 },
} as const;

const getPriorityColor = (priority: IssuePriority) => {
  switch (priority) {
    case "Critical":
      return "bg-red-100 text-red-800 border-red-200";
    case "High":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Low":
      return "bg-green-100 text-green-800 border-green-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const formatCategory = (category: string | { main: string; sub: string }) => {
  if (typeof category === "string") {
    return category.replace(/([A-Z])/g, " $1").trim();
  }
  return `${category.main.replace(/([A-Z])/g, " $1").trim()} - ${category.sub}`;
};

export function NewReportsQueue({
  reports,
  loading = false,
  onViewReport,
  onAssignTask,
  onViewLocation,
}: NewReportsQueueProps) {
  const [sortBy, setSortBy] = useState<"priority" | "time" | "location">(
    "priority"
  );

  const sortedReports = [...reports].sort((a, b) => {
    switch (sortBy) {
      case "priority":
        return (
          priorityConfig[b.priority].urgency -
          priorityConfig[a.priority].urgency
        );
      case "time":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "location":
        return a.location.address.localeCompare(b.location.address);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>New Reports Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            New Reports Queue
            <Badge variant="secondary">{reports.length}</Badge>
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant={sortBy === "priority" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("priority")}
            >
              Priority
            </Button>
            <Button
              variant={sortBy === "time" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("time")}
            >
              Time
            </Button>
            <Button
              variant={sortBy === "location" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("location")}
            >
              Location
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sortedReports.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No new reports</p>
            <p className="text-sm">
              All reports have been assigned or are being processed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReports.map((report) => {
              const PriorityIcon = priorityConfig[report.priority].icon;

              return (
                <div
                  key={report.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">
                        {report.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {report.description}
                      </p>
                    </div>
                    <Badge className={getPriorityColor(report.priority)}>
                      <PriorityIcon className="h-3 w-3 mr-1" />
                      {report.priority}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate max-w-48">
                        {report.location.address}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>
                        {formatDistanceToNow(new Date(report.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{formatCategory(report.category)}</span>
                    </div>
                    {report.images.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Camera className="h-4 w-4" />
                        <span>
                          {report.images.length} photo
                          {report.images.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => onViewReport(report.id)}
                      variant="outline"
                    >
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onAssignTask(report.id)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Assign Task
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onViewLocation(report.id)}
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
