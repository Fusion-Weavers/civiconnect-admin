"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  Star,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Award,
  Activity,
} from "lucide-react";
import { WorkerProfile } from "@/lib/types";

interface WorkerPerformanceData {
  month: string;
  tasksCompleted: number;
  averageRating: number;
  onTimeCompletion: number;
  averageCompletionTime: number;
}

interface WorkerWithPerformanceData extends WorkerProfile {
  performanceHistory?: WorkerPerformanceData[];
  performanceMetrics?: {
    thisMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
    lastMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
  };
}

interface WorkerPerformanceMetricsProps {
  worker: WorkerWithPerformanceData;
  timeframe?: "month" | "quarter" | "year";
}

// Mock performance history data
const mockPerformanceHistory: WorkerPerformanceData[] = [
  {
    month: "Jan",
    tasksCompleted: 15,
    averageRating: 4.2,
    onTimeCompletion: 85,
    averageCompletionTime: 18.5,
  },
  {
    month: "Feb",
    tasksCompleted: 18,
    averageRating: 4.4,
    onTimeCompletion: 88,
    averageCompletionTime: 17.2,
  },
  {
    month: "Mar",
    tasksCompleted: 22,
    averageRating: 4.6,
    onTimeCompletion: 91,
    averageCompletionTime: 16.8,
  },
  {
    month: "Apr",
    tasksCompleted: 20,
    averageRating: 4.8,
    onTimeCompletion: 94,
    averageCompletionTime: 15.9,
  },
  {
    month: "May",
    tasksCompleted: 25,
    averageRating: 4.9,
    onTimeCompletion: 96,
    averageCompletionTime: 15.2,
  },
  {
    month: "Jun",
    tasksCompleted: 23,
    averageRating: 4.7,
    onTimeCompletion: 92,
    averageCompletionTime: 16.1,
  },
];

export function WorkerPerformanceMetrics({
  worker,
  timeframe = "month",
}: WorkerPerformanceMetricsProps) {
  const performanceHistory =
    worker.performanceHistory || mockPerformanceHistory;

  const getPerformanceTrend = (current: number, previous: number) => {
    const change = current - previous;
    const percentage = previous > 0 ? (change / previous) * 100 : 0;

    return {
      change,
      percentage,
      isPositive: change > 0,
      icon: change > 0 ? TrendingUp : change < 0 ? TrendingDown : Activity,
      color:
        change > 0
          ? "text-green-600"
          : change < 0
          ? "text-red-600"
          : "text-gray-600",
    };
  };

  const ratingTrend = worker.performanceMetrics
    ? getPerformanceTrend(
        worker.performanceMetrics.thisMonth.averageRating,
        worker.performanceMetrics.lastMonth.averageRating
      )
    : null;

  const completionTrend = worker.performanceMetrics
    ? getPerformanceTrend(
        worker.performanceMetrics.thisMonth.onTimeCompletion,
        worker.performanceMetrics.lastMonth.onTimeCompletion
      )
    : null;

  const tasksTrend = worker.performanceMetrics
    ? getPerformanceTrend(
        worker.performanceMetrics.thisMonth.tasksCompleted,
        worker.performanceMetrics.lastMonth.tasksCompleted
      )
    : null;

  return (
    <div className="space-y-6">
      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Average Rating
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold">
                    {worker.performanceMetrics?.thisMonth.averageRating.toFixed(
                      1
                    ) || "4.5"}
                  </p>
                  <Star className="h-4 w-4 text-yellow-500" />
                </div>
                {ratingTrend && (
                  <div
                    className={`flex items-center space-x-1 text-xs ${ratingTrend.color}`}
                  >
                    <ratingTrend.icon className="h-3 w-3" />
                    <span>
                      {ratingTrend.isPositive ? "+" : ""}
                      {ratingTrend.change.toFixed(1)} from last month
                    </span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <Progress
                  value={
                    ((worker.performanceMetrics?.thisMonth.averageRating ||
                      4.5) /
                      5) *
                    100
                  }
                  className="h-2 w-16"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Tasks Completed
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold">
                    {worker.performanceMetrics?.thisMonth.tasksCompleted || 20}
                  </p>
                  <Target className="h-4 w-4 text-blue-500" />
                </div>
                {tasksTrend && (
                  <div
                    className={`flex items-center space-x-1 text-xs ${tasksTrend.color}`}
                  >
                    <tasksTrend.icon className="h-3 w-3" />
                    <span>
                      {tasksTrend.isPositive ? "+" : ""}
                      {tasksTrend.change} from last month
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  On-Time Rate
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold">
                    {worker.performanceMetrics?.thisMonth.onTimeCompletion ||
                      92}
                    %
                  </p>
                  <Clock className="h-4 w-4 text-green-500" />
                </div>
                {completionTrend && (
                  <div
                    className={`flex items-center space-x-1 text-xs ${completionTrend.color}`}
                  >
                    <completionTrend.icon className="h-3 w-3" />
                    <span>
                      {completionTrend.isPositive ? "+" : ""}
                      {completionTrend.change}% from last month
                    </span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <Progress
                  value={
                    worker.performanceMetrics?.thisMonth.onTimeCompletion || 92
                  }
                  className="h-2 w-16"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Avg Completion Time
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold">
                    {worker.averageCompletionTime.toFixed(1)}h
                  </p>
                  <Activity className="h-4 w-4 text-purple-500" />
                </div>
                <p className="text-xs text-gray-500">Target: &lt;18h</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks Completed Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span>Tasks Completed Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="tasksCompleted"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Rating and On-Time Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span>Quality Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="rating" domain={[0, 5]} />
                <YAxis
                  yAxisId="completion"
                  orientation="right"
                  domain={[0, 100]}
                />
                <Tooltip />
                <Line
                  yAxisId="rating"
                  type="monotone"
                  dataKey="averageRating"
                  stroke="#eab308"
                  strokeWidth={2}
                  dot={{ fill: "#eab308" }}
                  name="Rating"
                />
                <Line
                  yAxisId="completion"
                  type="monotone"
                  dataKey="onTimeCompletion"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981" }}
                  name="On-Time %"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Award className="h-5 w-5 text-purple-600" />
            <span>Performance Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {worker.performanceMetrics?.thisMonth.averageRating >= 4.5 && (
              <div className="flex items-center space-x-2 p-3 bg-yellow-50 rounded-lg">
                <Star className="h-4 w-4 text-yellow-600" />
                <span className="text-sm text-yellow-800">
                  <strong>Excellent Quality:</strong> Consistently high ratings
                  above 4.5/5.0
                </span>
              </div>
            )}

            {worker.performanceMetrics?.thisMonth.onTimeCompletion >= 90 && (
              <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg">
                <Clock className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-800">
                  <strong>Reliable Delivery:</strong>{" "}
                  {worker.performanceMetrics.thisMonth.onTimeCompletion}%
                  on-time completion rate
                </span>
              </div>
            )}

            {ratingTrend?.isPositive && ratingTrend.change > 0.2 && (
              <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-800">
                  <strong>Improving Performance:</strong> Rating increased by{" "}
                  {ratingTrend.change.toFixed(1)} points this month
                </span>
              </div>
            )}

            {worker.averageCompletionTime < 16 && (
              <div className="flex items-center space-x-2 p-3 bg-purple-50 rounded-lg">
                <Activity className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-purple-800">
                  <strong>Efficient Worker:</strong> Average completion time of{" "}
                  {worker.averageCompletionTime.toFixed(1)}h is well below
                  target
                </span>
              </div>
            )}

            {/* Areas for improvement */}
            {worker.performanceMetrics?.thisMonth.onTimeCompletion < 80 && (
              <div className="flex items-center space-x-2 p-3 bg-red-50 rounded-lg">
                <Clock className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-800">
                  <strong>Needs Attention:</strong> On-time completion rate
                  below 80% - consider workload adjustment
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
