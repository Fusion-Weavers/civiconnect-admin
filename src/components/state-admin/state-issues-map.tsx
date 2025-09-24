"use client";

import { useState, useEffect } from "react";
import { Map, Marker } from "pigeon-maps";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  Filter,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Issue, IssueStatus, IssuePriority } from "@/lib/types";

interface StateIssuesMapProps {
  issues: Issue[];
  loading?: boolean;
  onIssueSelect?: (issue: Issue) => void;
}

const statusColors: Record<IssueStatus, string> = {
  Reported: "#3b82f6", // blue
  Assigned: "#f59e0b", // amber
  "In Progress": "#eab308", // yellow
  Completed: "#10b981", // emerald
  Verified: "#059669", // green
  Resolved: "#34d399", // emerald-400
  Closed: "#6b7280", // gray
};

const priorityColors: Record<IssuePriority, string> = {
  Low: "#10b981", // green
  Medium: "#f59e0b", // amber
  High: "#ef4444", // red
  Critical: "#dc2626", // dark red
};

const statusStyles: Record<IssueStatus, string> = {
  Reported:
    "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  Assigned:
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
  "In Progress":
    "bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300",
  Completed:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300",
  Verified:
    "bg-green-50 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300",
  Resolved:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300",
  Closed:
    "bg-gray-50 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300",
};

export function StateIssuesMap({
  issues,
  loading = false,
  onIssueSelect,
}: StateIssuesMapProps) {
  const [selectedIssueIndex, setSelectedIssueIndex] = useState(0);
  const [center, setCenter] = useState<[number, number]>([34.0522, -118.2437]); // Default center
  const [zoom, setZoom] = useState(10);
  const [filterStatus, setFilterStatus] = useState<IssueStatus | "all">("all");

  // Filter issues based on status
  const filteredIssues =
    filterStatus === "all"
      ? issues
      : issues.filter((issue) => issue.status === filterStatus);

  // Calculate state center from issues
  useEffect(() => {
    if (filteredIssues.length > 0) {
      const avgLat =
        filteredIssues.reduce((sum, issue) => sum + issue.location.lat, 0) /
        filteredIssues.length;
      const avgLng =
        filteredIssues.reduce((sum, issue) => sum + issue.location.lng, 0) /
        filteredIssues.length;
      setCenter([avgLat, avgLng]);
      setSelectedIssueIndex(0);
    }
  }, [filteredIssues]);

  // Focus on selected issue
  useEffect(() => {
    if (filteredIssues.length > 0 && filteredIssues[selectedIssueIndex]) {
      const issue = filteredIssues[selectedIssueIndex];
      setCenter([issue.location.lat, issue.location.lng]);
      setZoom(14);
    }
  }, [selectedIssueIndex, filteredIssues]);

  const handleMarkerClick = (index: number) => {
    setSelectedIssueIndex(index);
    const issue = filteredIssues[index];
    onIssueSelect?.(issue);
  };

  const handleNext = () => {
    if (filteredIssues.length > 0) {
      setSelectedIssueIndex((prev) => (prev + 1) % filteredIssues.length);
    }
  };

  const handlePrev = () => {
    if (filteredIssues.length > 0) {
      setSelectedIssueIndex(
        (prev) => (prev - 1 + filteredIssues.length) % filteredIssues.length
      );
    }
  };

  const resetView = () => {
    if (filteredIssues.length > 0) {
      const avgLat =
        filteredIssues.reduce((sum, issue) => sum + issue.location.lat, 0) /
        filteredIssues.length;
      const avgLng =
        filteredIssues.reduce((sum, issue) => sum + issue.location.lng, 0) /
        filteredIssues.length;
      setCenter([avgLat, avgLng]);
      setZoom(10);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>State-wide Issues Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative h-96 w-full">
            <Skeleton className="h-full w-full rounded-lg" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-lg">
              <p className="text-white text-lg font-semibold">Loading Map...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-8 text-center min-h-[500px]">
        <MapPin className="h-12 w-12 text-blue-400 dark:text-blue-300 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          No Issues to Display
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          There are currently no issues with location data to show on the map.
        </p>
        <span className="inline-block px-3 py-1 text-xs rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
          State-wide Issues Map
        </span>
      </div>
    );
  }

  const selectedIssue = filteredIssues[selectedIssueIndex];
  const statusOptions: (IssueStatus | "all")[] = [
    "all",
    "Reported",
    "Assigned",
    "In Progress",
    "Completed",
    "Verified",
    "Closed",
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            State-wide Issues Map
            <Badge variant="outline">{filteredIssues.length} Issues</Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as IssueStatus | "all")
              }
              className="px-3 py-1 text-sm border rounded-md bg-background"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status === "all" ? "All Status" : status}
                </option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={resetView}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Map */}
        <div className="relative h-96 w-full rounded-lg overflow-hidden border">
          <Map
            center={center}
            zoom={zoom}
            onBoundsChanged={({ center, zoom }) => {
              setCenter(center);
              setZoom(zoom);
            }}
            attribution={false}
            metaWheelZoom={false}
          >
            {filteredIssues.map((issue, index) => (
              <Marker
                key={issue.id}
                width={index === selectedIssueIndex ? 48 : 36}
                anchor={[issue.location.lat, issue.location.lng]}
                color={statusColors[issue.status]}
                onClick={() => handleMarkerClick(index)}
              />
            ))}
          </Map>

          {/* Map Controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoom(Math.min(zoom + 1, 18))}
              className="h-8 w-8 p-0 bg-white/90 backdrop-blur-sm"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoom(Math.max(zoom - 1, 1))}
              className="h-8 w-8 p-0 bg-white/90 backdrop-blur-sm"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Selected Issue Info */}
        {selectedIssue && (
          <Card className="border-0 bg-gradient-to-br from-white/90 via-blue-50/80 to-blue-100/60 dark:from-slate-900/90 dark:via-slate-800/80 dark:to-slate-900/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="truncate">{selectedIssue.title}</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handlePrev}
                    disabled={filteredIssues.length <= 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {selectedIssueIndex + 1} of {filteredIssues.length}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleNext}
                    disabled={filteredIssues.length <= 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span className="text-sm">
                  {selectedIssue.location.address || "No address provided"}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={cn(
                    "font-semibold",
                    statusStyles[selectedIssue.status]
                  )}
                >
                  {selectedIssue.status}
                </Badge>
                <Badge variant="outline">
                  {selectedIssue.priority} Priority
                </Badge>
                <Badge variant="outline">
                  {typeof selectedIssue.category === "string"
                    ? selectedIssue.category
                    : selectedIssue.category.main}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {selectedIssue.description}
              </p>
              <div className="text-xs text-muted-foreground">
                Reported:{" "}
                {new Date(selectedIssue.createdAt).toLocaleDateString()}
                {selectedIssue.districtId && (
                  <span className="ml-2">
                    District: {selectedIssue.districtId}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
