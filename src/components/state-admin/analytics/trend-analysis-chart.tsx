"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Legend,
} from "recharts";
import { ChartContainer, ChartConfig } from "@/components/ui/chart";
import { TrendingUp, TrendingDown, Calendar, BarChart3 } from "lucide-react";
import { useState } from "react";
import type { AnalyticsData } from "@/app/(app)/state/analytics/page";

interface TrendAnalysisChartProps {
  data: AnalyticsData | null;
}

const chartConfig: ChartConfig = {
  issuesResolved: {
    label: "Issues Resolved",
    color: "#10b981",
  },
  averageResolutionTime: {
    label: "Avg Resolution Time (hrs)",
    color: "#3b82f6",
  },
  workerProductivity: {
    label: "Worker Productivity",
    color: "#f59e0b",
  },
};

type ChartType = "line" | "area" | "composed";

export function TrendAnalysisChart({ data }: TrendAnalysisChartProps) {
  const [chartType, setChartType] = useState<ChartType>("line");
  const [selectedMetric, setSelectedMetric] = useState<
    "all" | "issuesResolved" | "averageResolutionTime" | "workerProductivity"
  >("all");

  if (!data) return null;

  const { timeSeriesData } = data;

  // Calculate trend indicators
  const calculateTrend = (values: number[]) => {
    if (values.length < 2) return { direction: "stable", percentage: 0 };

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg =
      firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg =
      secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    const percentage =
      firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;
    const direction =
      percentage > 5 ? "up" : percentage < -5 ? "down" : "stable";

    return { direction, percentage: Math.abs(percentage) };
  };

  const issuesResolvedTrend = calculateTrend(
    timeSeriesData.map((d) => d.issuesResolved)
  );
  const resolutionTimeTrend = calculateTrend(
    timeSeriesData.map((d) => d.averageResolutionTime)
  );
  const productivityTrend = calculateTrend(
    timeSeriesData.map((d) => d.workerProductivity)
  );

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    // Use consistent formatting to avoid hydration issues
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
  };

  const renderChart = () => {
    const commonProps = {
      data: timeSeriesData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };

    switch (chartType) {
      case "area":
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={formatDate} />
            <YAxis />
            <Tooltip
              labelFormatter={(value) => formatDate(value as string)}
              formatter={(value, name) => [
                typeof value === "number" ? value.toFixed(1) : value,
                chartConfig[name as keyof typeof chartConfig]?.label || name,
              ]}
            />
            <Legend />
            {(selectedMetric === "all" ||
              selectedMetric === "issuesResolved") && (
                <Area
                  type="monotone"
                  dataKey="issuesResolved"
                  stackId="1"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.6}
                  name="Issues Resolved"
                />
              )}
            {(selectedMetric === "all" ||
              selectedMetric === "averageResolutionTime") && (
                <Area
                  type="monotone"
                  dataKey="averageResolutionTime"
                  stackId="2"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  name="Avg Resolution Time (hrs)"
                />
              )}
            {(selectedMetric === "all" ||
              selectedMetric === "workerProductivity") && (
                <Area
                  type="monotone"
                  dataKey="workerProductivity"
                  stackId="3"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.6}
                  name="Worker Productivity"
                />
              )}
          </AreaChart>
        );

      case "composed":
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={formatDate} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip
              labelFormatter={(value) => formatDate(value as string)}
              formatter={(value, name) => [
                typeof value === "number" ? value.toFixed(1) : value,
                chartConfig[name as keyof typeof chartConfig]?.label || name,
              ]}
            />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="issuesResolved"
              fill="#10b981"
              name="Issues Resolved"
              opacity={0.8}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="averageResolutionTime"
              stroke="#3b82f6"
              strokeWidth={3}
              name="Avg Resolution Time (hrs)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="workerProductivity"
              stroke="#f59e0b"
              strokeWidth={3}
              name="Worker Productivity"
            />
          </ComposedChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={formatDate} />
            <YAxis />
            <Tooltip
              labelFormatter={(value) => formatDate(value as string)}
              formatter={(value, name) => [
                typeof value === "number" ? value.toFixed(1) : value,
                chartConfig[name as keyof typeof chartConfig]?.label || name,
              ]}
            />
            <Legend />
            {(selectedMetric === "all" ||
              selectedMetric === "issuesResolved") && (
                <Line
                  type="monotone"
                  dataKey="issuesResolved"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                  name="Issues Resolved"
                />
              )}
            {(selectedMetric === "all" ||
              selectedMetric === "averageResolutionTime") && (
                <Line
                  type="monotone"
                  dataKey="averageResolutionTime"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                  name="Avg Resolution Time (hrs)"
                />
              )}
            {(selectedMetric === "all" ||
              selectedMetric === "workerProductivity") && (
                <Line
                  type="monotone"
                  dataKey="workerProductivity"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ fill: "#f59e0b", strokeWidth: 2, r: 4 }}
                  name="Worker Productivity"
                />
              )}
          </LineChart>
        );
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <BarChart3 className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (direction: string) => {
    switch (direction) {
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
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5" />
            Trend Analysis
          </CardTitle>
          <div className="flex items-center gap-2">
            <select
              value={selectedMetric}
              onChange={(e) =>
                setSelectedMetric(e.target.value as typeof selectedMetric)
              }
              className="px-2 py-1 text-sm border rounded bg-background"
            >
              <option value="all">All Metrics</option>
              <option value="issuesResolved">Issues Resolved</option>
              <option value="averageResolutionTime">Resolution Time</option>
              <option value="workerProductivity">Productivity</option>
            </select>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as ChartType)}
              className="px-2 py-1 text-sm border rounded bg-background"
            >
              <option value="line">Line Chart</option>
              <option value="area">Area Chart</option>
              <option value="composed">Combined Chart</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 w-full">
        {/* Trend Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Issues Resolved</div>
              <div className="text-xs text-muted-foreground">
                Trend over period
              </div>
            </div>
            <Badge
              variant="outline"
              className={getTrendColor(issuesResolvedTrend.direction)}
            >
              {getTrendIcon(issuesResolvedTrend.direction)}
              {issuesResolvedTrend.percentage.toFixed(1)}%
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Resolution Time</div>
              <div className="text-xs text-muted-foreground">
                Efficiency trend
              </div>
            </div>
            <Badge
              variant="outline"
              className={getTrendColor(
                resolutionTimeTrend.direction === "up"
                  ? "down"
                  : resolutionTimeTrend.direction === "down"
                    ? "up"
                    : "stable"
              )}
            >
              {getTrendIcon(
                resolutionTimeTrend.direction === "up"
                  ? "down"
                  : resolutionTimeTrend.direction === "down"
                    ? "up"
                    : "stable"
              )}
              {resolutionTimeTrend.percentage.toFixed(1)}%
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Worker Productivity</div>
              <div className="text-xs text-muted-foreground">
                Performance trend
              </div>
            </div>
            <Badge
              variant="outline"
              className={getTrendColor(productivityTrend.direction)}
            >
              {getTrendIcon(productivityTrend.direction)}
              {productivityTrend.percentage.toFixed(1)}%
            </Badge>
          </div>
        </div>

        {/* Main Chart */}
        <div className="w-full">
          <ChartContainer config={chartConfig} className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Key Insights - Compact */}
        <div className="space-y-3 w-full">
          <h3 className="text-lg font-semibold">Key Insights</h3>
          <div className="grid grid-cols-1 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                Performance Summary
              </div>
              <div className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
                <p>• Total data points: {timeSeriesData.length}</p>
                <p>
                  • Peak issues resolved:{" "}
                  {Math.max(...timeSeriesData.map((d) => d.issuesResolved))}
                </p>
                <p>
                  • Best resolution time:{" "}
                  {Math.min(
                    ...timeSeriesData.map((d) => d.averageResolutionTime)
                  ).toFixed(1)}
                  h
                </p>
              </div>
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
                Improvement Areas
              </div>
              <div className="space-y-1 text-sm text-green-700 dark:text-green-300">
                {issuesResolvedTrend.direction === "up" && (
                  <p>• Issues resolution trending upward ↗</p>
                )}
                {resolutionTimeTrend.direction === "down" && (
                  <p>• Resolution time improving ↗</p>
                )}
                {productivityTrend.direction === "up" && (
                  <p>• Worker productivity increasing ↗</p>
                )}
                {issuesResolvedTrend.direction === "down" && (
                  <p>• Focus on increasing issue resolution</p>
                )}
                {resolutionTimeTrend.direction === "up" && (
                  <p>• Work on reducing resolution time</p>
                )}
                {productivityTrend.direction === "down" && (
                  <p>• Address worker productivity decline</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
