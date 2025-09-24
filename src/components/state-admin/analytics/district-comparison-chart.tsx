"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";
import { ChartContainer, ChartConfig } from "@/components/ui/chart";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { AnalyticsData } from "@/app/(app)/state/analytics/page";

interface DistrictComparisonChartProps {
  data: AnalyticsData | null;
}

const chartConfig: ChartConfig = {
  completionRate: {
    label: "Completion Rate",
    color: "#10b981",
  },
  productivity: {
    label: "Productivity",
    color: "#3b82f6",
  },
  resolutionTime: {
    label: "Resolution Time",
    color: "#f59e0b",
  },
};

export function DistrictComparisonChart({
  data,
}: DistrictComparisonChartProps) {
  if (!data) return null;

  const { districtMetrics } = data;

  // Prepare data for radar chart (normalize values for better visualization)
  const radarData = districtMetrics.map((district) => ({
    district: district.districtName,
    completionRate: district.completionRate,
    productivity: Math.min(district.productivity * 10, 100), // Scale productivity for radar
    efficiency: Math.max(0, 100 - district.averageResolutionTime), // Inverse of resolution time
  }));

  // Prepare data for ranking chart
  const rankingData = [...districtMetrics]
    .sort((a, b) => b.completionRate - a.completionRate)
    .map((district, index) => ({
      ...district,
      rank: index + 1,
    }));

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

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return "bg-green-50 text-green-800 border-green-200";
      case "down":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-gray-50 text-gray-800 border-gray-200";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">District Performance Comparison</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 w-full">
        {/* Grid Layout for better space utilization */}
        <div className="grid grid-cols-1 gap-6">
          {/* District Rankings Table */}
          <div className="space-y-3 w-full">
            <h3 className="text-lg font-semibold">District Rankings</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {rankingData.map((district) => (
                <div
                  key={district.districtId}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm font-semibold flex-shrink-0">
                      {district.rank}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{district.districtName}</div>
                      <div className="text-sm text-muted-foreground truncate">
                        {district.workerCount} workers • {district.issuesResolved} resolved
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <Badge
                      variant="outline"
                      className={getTrendColor(district.trend)}
                    >
                      {getTrendIcon(district.trend)}
                      {district.completionRate.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Radar Chart */}
          <div className="space-y-3 w-full">
            <h3 className="text-lg font-semibold">Multi-Dimensional Performance</h3>
            <div className="w-full">
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={radarData}
                    margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
                  >
                    <PolarGrid />
                    <PolarAngleAxis dataKey="district" tick={{ fontSize: 10 }} />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fontSize: 8 }}
                      tickCount={5}
                    />
                    <Radar
                      name="Completion Rate"
                      dataKey="completionRate"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.1}
                      strokeWidth={2}
                    />
                    <Radar
                      name="Productivity"
                      dataKey="productivity"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.1}
                      strokeWidth={2}
                    />
                    <Radar
                      name="Efficiency"
                      dataKey="efficiency"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.1}
                      strokeWidth={2}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white dark:bg-slate-800 border rounded-lg shadow-lg p-3">
                              <p className="font-medium">{label}</p>
                              {payload.map((entry, index) => (
                                <p
                                  key={index}
                                  className="text-sm"
                                  style={{ color: entry.color }}
                                >
                                  {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
                                  {entry.name === "Completion Rate" && "%"}
                                </p>
                              ))}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </div>
        </div>

        {/* Detailed Metrics Comparison - Compact */}
        <div className="space-y-3 w-full">
          <h3 className="text-lg font-semibold">Detailed Metrics</h3>
          <div className="w-full">
            <ChartContainer config={chartConfig} className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={districtMetrics}
                  margin={{ top: 20, right: 20, left: 20, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="districtName"
                    tick={{ fontSize: 10 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-slate-800 border rounded-lg shadow-lg p-3">
                            <p className="font-medium">{label}</p>
                            <div className="space-y-1 text-sm">
                              <p>Completion Rate: {data.completionRate.toFixed(1)}%</p>
                              <p>Issues Resolved: {data.issuesResolved}</p>
                              <p>Avg Resolution: {data.averageResolutionTime.toFixed(1)}h</p>
                              <p>Workers: {data.workerCount}</p>
                              <p>Productivity: {data.productivity.toFixed(1)}</p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="completionRate"
                    fill="#10b981"
                    name="Completion Rate (%)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-sm font-medium text-green-800 dark:text-green-200">
              Best Performer
            </div>
            <div className="text-lg font-semibold text-green-900 dark:text-green-100">
              {rankingData[0]?.districtName}
            </div>
            <div className="text-sm text-green-700 dark:text-green-300">
              {rankingData[0]?.completionRate.toFixed(1)}% completion rate
            </div>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Most Productive
            </div>
            <div className="text-lg font-semibold text-blue-900 dark:text-blue-100">
              {
                [...districtMetrics].sort(
                  (a, b) => b.productivity - a.productivity
                )[0]?.districtName
              }
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">
              {[...districtMetrics]
                .sort((a, b) => b.productivity - a.productivity)[0]
                ?.productivity.toFixed(1)}{" "}
              issues/worker
            </div>
          </div>

          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <div className="text-sm font-medium text-amber-800 dark:text-amber-200">
              Fastest Resolution
            </div>
            <div className="text-lg font-semibold text-amber-900 dark:text-amber-100">
              {
                [...districtMetrics].sort(
                  (a, b) => a.averageResolutionTime - b.averageResolutionTime
                )[0]?.districtName
              }
            </div>
            <div className="text-sm text-amber-700 dark:text-amber-300">
              {[...districtMetrics]
                .sort(
                  (a, b) => a.averageResolutionTime - b.averageResolutionTime
                )[0]
                ?.averageResolutionTime.toFixed(1)}
              h average
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
