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
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ChartContainer, ChartConfig } from "@/components/ui/chart";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import type { AnalyticsData } from "@/app/(app)/state/analytics/page";

interface StateAnalyticsDashboardProps {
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
  completionRate: {
    label: "Completion Rate (%)",
    color: "#f59e0b",
  },
  productivity: {
    label: "Worker Productivity",
    color: "#8b5cf6",
  },
};

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

export function StateAnalyticsDashboard({
  data,
}: StateAnalyticsDashboardProps) {
  if (!data) return null;

  const { stateMetrics, districtMetrics } = data;

  // Prepare data for district comparison chart
  const districtChartData = districtMetrics.map((district) => ({
    name: district.districtName,
    issuesResolved: district.issuesResolved,
    completionRate: district.completionRate,
    averageResolutionTime: district.averageResolutionTime,
    productivity: district.productivity,
  }));

  // Prepare data for completion rate pie chart
  const completionRateData = [
    { name: "Completed", value: stateMetrics.completionRate },
    { name: "Pending", value: 100 - stateMetrics.completionRate },
  ];

  // Calculate performance indicators
  const topPerformingDistrict = districtMetrics.reduce((prev, current) =>
    prev.completionRate > current.completionRate ? prev : current
  );

  const lowPerformingDistricts = districtMetrics.filter(
    (district) => district.completionRate < 50
  );

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Issues Resolved
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-1">
              {stateMetrics.totalIssuesResolved.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all districts
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Resolution Time
            </CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {stateMetrics.averageResolutionTime.toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">
              From report to completion
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              State Completion Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 mb-1">
              {stateMetrics.completionRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Issues successfully resolved
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Worker Productivity
            </CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 mb-1">
              {stateMetrics.workerProductivity.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">Issues per worker</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Top Performing District
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-xl font-semibold">
                {topPerformingDistrict.districtName}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-50 text-green-800">
                  {topPerformingDistrict.completionRate.toFixed(1)}% completion
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {topPerformingDistrict.issuesResolved} issues resolved
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Districts Needing Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowPerformingDistricts.length > 0 ? (
                lowPerformingDistricts.slice(0, 3).map((district) => (
                  <div
                    key={district.districtId}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">{district.districtName}</span>
                    <Badge variant="outline" className="bg-red-50 text-red-800">
                      {district.completionRate.toFixed(1)}%
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground">
                  All districts performing well!
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">State Completion Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={completionRateData}
                    cx="50%"
                    cy="50%"
                    innerRadius={20}
                    outerRadius={50}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {completionRateData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === 0 ? "#10b981" : "#e5e7eb"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${typeof value === 'number' ? value.toFixed(1) : value}%`, ""]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* District Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>District Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={districtChartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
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
                              {entry.name}: {entry.value}
                              {entry.dataKey === "completionRate" && "%"}
                              {entry.dataKey === "averageResolutionTime" && "h"}
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar
                  dataKey="issuesResolved"
                  fill="#10b981"
                  name="Issues Resolved"
                />
                <Bar
                  dataKey="completionRate"
                  fill="#3b82f6"
                  name="Completion Rate (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
