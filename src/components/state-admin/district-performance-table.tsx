"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg animate-pulse">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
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
    <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
      <div 
        className="max-h-[500px] overflow-y-auto" 
        style={{ 
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
        }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        <Table>
          <TableHeader className="sticky top-0 z-50 bg-gray-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b-2 border-gray-200 dark:border-slate-700">
            <TableRow className="bg-gray-50/95 dark:bg-slate-800/95 hover:bg-gray-50/95 dark:hover:bg-slate-800/95">
              <TableHead className="font-semibold text-gray-700 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  District
                  <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 text-xs">
                    {data.length}
                  </Badge>
                </div>
              </TableHead>
              <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Officer</TableHead>
              <TableHead className="text-center font-semibold text-gray-700 dark:text-gray-300">Issues</TableHead>
              <TableHead className="text-center font-semibold text-gray-700 dark:text-gray-300">Completion Rate</TableHead>
              <TableHead className="text-center font-semibold text-gray-700 dark:text-gray-300">Avg. Resolution</TableHead>
              <TableHead className="text-center font-semibold text-gray-700 dark:text-gray-300">Last Activity</TableHead>
              <TableHead className="text-center font-semibold text-gray-700 dark:text-gray-300">Trend</TableHead>
            </TableRow>
          </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-12 text-gray-500 dark:text-gray-400"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="font-medium">No districts found</div>
                      <div className="text-sm">District data will appear here once available</div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                data.map((district) => (
                  <TableRow key={district.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors duration-150">
                    <TableCell className="font-medium">
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{district.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          ID: {district.id}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-gray-900 dark:text-white">{district.officerName}</div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {district.totalIssues}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {district.activeIssues} active
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-semibold border-0",
                          getCompletionRateColor(district.completionRate)
                        )}
                      >
                        {district.completionRate.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {formatResolutionTime(district.averageResolutionTime)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {formatLastActivity(district.lastActivity)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getTrendIcon(district.trend)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
      </div>
    </div>
  );
}

