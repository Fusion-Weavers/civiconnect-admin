"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatRelativeTime } from "@/lib/utils";

interface DistrictPerformanceData {
  id: string;
  name: string;
  officerName: string;
  totalIssues: number;
  completedIssues: number;
  completionRate: number;
  activeIssues: number;
  averageResolutionTime: number; // in hours
  lastActivity: Date;
  trend: "up" | "down" | "stable";
}

interface DistrictPerformanceTableProps {
  data: DistrictPerformanceData[];
  loading?: boolean;
  onViewDistrict?: (districtId: string) => void;
}

export function DistrictPerformanceTable({
  data,
  loading = false,
  onViewDistrict,
}: DistrictPerformanceTableProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>District Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-600 bg-green-50 dark:bg-green-900/20";
    if (rate >= 60) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20";
    return "text-red-600 bg-red-50 dark:bg-red-900/20";
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatResolutionTime = (hours: number) => {
    if (hours < 24) {
      return `${Math.round(hours)}h`;
    }
    const days = Math.round(hours / 24);
    return `${days}d`;
  };

  const formatLastActivity = formatRelativeTime;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          District Performance Overview
          <Badge variant="outline" className="ml-2">
            {data.length} Districts
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>District</TableHead>
                <TableHead>Officer</TableHead>
                <TableHead className="text-center">Issues</TableHead>
                <TableHead className="text-center">Completion Rate</TableHead>
                <TableHead className="text-center">Avg. Resolution</TableHead>
                <TableHead className="text-center">Last Activity</TableHead>
                <TableHead className="text-center">Trend</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No districts found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((district) => (
                  <TableRow key={district.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <div>
                        <div className="font-semibold">{district.name}</div>
                        <div className="text-sm text-muted-foreground">
                          ID: {district.id}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{district.officerName}</div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="font-semibold">
                          {district.totalIssues}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {district.activeIssues} active
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-semibold",
                          getCompletionRateColor(district.completionRate)
                        )}
                      >
                        {district.completionRate.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="font-medium">
                        {formatResolutionTime(district.averageResolutionTime)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="text-sm">
                        {formatLastActivity(district.lastActivity)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getTrendIcon(district.trend)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewDistrict?.(district.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View district details</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
