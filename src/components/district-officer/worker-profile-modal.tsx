"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow, format } from "date-fns";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Minus,
  Star,
  TrendingUp,
  TrendingDown,
  MessageCircle,
  UserPlus,
  Award,
  Target,
  Activity,
} from "lucide-react";
import { WorkerProfile, Issue } from "@/lib/types";

interface WorkerWithExtendedData extends WorkerProfile {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
    estimatedCompletion?: Date;
  };
  taskHistory?: Issue[];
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

interface WorkerProfileModalProps {
  workerId: string;
  worker?: WorkerWithExtendedData;
  open: boolean;
  onClose: () => void;
  onMessageWorker?: (workerId: string) => void;
  onAssignTask?: (workerId: string) => void;
}

export function WorkerProfileModal({
  workerId,
  worker,
  open,
  onClose,
  onMessageWorker,
  onAssignTask,
}: WorkerProfileModalProps) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!worker) {
    return null;
  }

  const getStatusColor = (status: WorkerProfile["currentStatus"]) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 border-green-200";
      case "busy":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "offline":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: WorkerProfile["currentStatus"]) => {
    switch (status) {
      case "available":
        return <CheckCircle className="h-4 w-4" />;
      case "busy":
        return <Clock className="h-4 w-4" />;
      case "offline":
        return <Minus className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "High":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "Medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "Low":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Verified":
        return "bg-green-100 text-green-800";
      case "Completed":
        return "bg-blue-100 text-blue-800";
      case "In Progress":
        return "bg-yellow-100 text-yellow-800";
      case "Assigned":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const performanceChange = worker.performanceMetrics
    ? worker.performanceMetrics.thisMonth.averageRating -
      worker.performanceMetrics.lastMonth.averageRating
    : 0;

  const completionChange = worker.performanceMetrics
    ? worker.performanceMetrics.thisMonth.onTimeCompletion -
      worker.performanceMetrics.lastMonth.onTimeCompletion
    : 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${worker.name}`}
              />
              <AvatarFallback>
                {worker.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">{worker.name}</h2>
              <p className="text-sm text-gray-500">
                {worker.position} • {worker.department}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="flex space-x-2">
            <Button
              onClick={() => onMessageWorker?.(worker.employeeId)}
              className="flex items-center space-x-2"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Message Worker</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => onAssignTask?.(worker.employeeId)}
              disabled={worker.currentStatus === "offline"}
              className="flex items-center space-x-2"
            >
              <UserPlus className="h-4 w-4" />
              <span>Assign Task</span>
            </Button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="history">Task History</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Employee ID</p>
                        <p className="text-sm text-gray-600">
                          {worker.employeeId}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Phone</p>
                        <p className="text-sm text-gray-600">{worker.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">District</p>
                        <p className="text-sm text-gray-600">
                          {worker.districtId}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Joined</p>
                        <p className="text-sm text-gray-600">
                          {format(worker.createdAt, "MMM dd, yyyy")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        {getStatusIcon(worker.currentStatus)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Current Status</p>
                        <Badge
                          variant="outline"
                          className={`${getStatusColor(
                            worker.currentStatus
                          )} text-xs`}
                        >
                          <span className="capitalize">
                            {worker.currentStatus}
                          </span>
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Current Task */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Current Task</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {worker.currentTask ? (
                      <div className="space-y-3">
                        <div>
                          <p className="font-medium">
                            {worker.currentTask.title}
                          </p>
                          <div className="flex items-center text-sm text-gray-500 mt-1">
                            <MapPin className="h-3 w-3 mr-1" />
                            {worker.currentTask.location}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge
                            variant="outline"
                            className={`${getPriorityColor(
                              worker.currentTask.priority
                            )} text-xs`}
                          >
                            {worker.currentTask.priority} Priority
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Started{" "}
                            {formatDistanceToNow(
                              worker.currentTask.assignedAt,
                              {
                                addSuffix: true,
                              }
                            )}
                          </span>
                        </div>
                        {worker.currentTask.estimatedCompletion && (
                          <div className="text-sm text-gray-600">
                            <Clock className="h-3 w-3 inline mr-1" />
                            Est. completion:{" "}
                            {format(
                              worker.currentTask.estimatedCompletion,
                              "MMM dd, h:mm a"
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No active task assigned</p>
                        <p className="text-sm">
                          {worker.activeTasksCount > 0
                            ? `${worker.activeTasksCount} task${
                                worker.activeTasksCount > 1 ? "s" : ""
                              } in queue`
                            : "Worker is available for assignment"}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Active Tasks
                        </p>
                        <p className="text-2xl font-bold">
                          {worker.activeTasksCount}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Completed
                        </p>
                        <p className="text-2xl font-bold">
                          {worker.completedTasksCount}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Avg Time
                        </p>
                        <p className="text-2xl font-bold">
                          {worker.averageCompletionTime.toFixed(1)}h
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Last Active
                        </p>
                        <p className="text-sm font-bold">
                          {formatDistanceToNow(worker.lastActivity, {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              {worker.performanceMetrics ? (
                <div className="space-y-4">
                  {/* Performance Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          <Star className="h-5 w-5 text-yellow-500" />
                          <span>Average Rating</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold">
                              {worker.performanceMetrics.thisMonth.averageRating.toFixed(
                                1
                              )}
                            </span>
                            <div className="flex items-center space-x-1">
                              {performanceChange > 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600" />
                              ) : performanceChange < 0 ? (
                                <TrendingDown className="h-4 w-4 text-red-600" />
                              ) : (
                                <Minus className="h-4 w-4 text-gray-600" />
                              )}
                              <span
                                className={`text-sm ${
                                  performanceChange > 0
                                    ? "text-green-600"
                                    : performanceChange < 0
                                    ? "text-red-600"
                                    : "text-gray-600"
                                }`}
                              >
                                {performanceChange > 0 ? "+" : ""}
                                {performanceChange.toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <Progress
                            value={
                              (worker.performanceMetrics.thisMonth
                                .averageRating /
                                5) *
                              100
                            }
                            className="h-2"
                          />
                          <p className="text-xs text-gray-500">
                            Last month:{" "}
                            {worker.performanceMetrics.lastMonth.averageRating.toFixed(
                              1
                            )}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          <Target className="h-5 w-5 text-blue-600" />
                          <span>Tasks Completed</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold">
                              {
                                worker.performanceMetrics.thisMonth
                                  .tasksCompleted
                              }
                            </span>
                            <div className="text-sm text-gray-500">
                              this month
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            Last month:{" "}
                            {worker.performanceMetrics.lastMonth.tasksCompleted}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          <Clock className="h-5 w-5 text-green-600" />
                          <span>On-Time Rate</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold">
                              {
                                worker.performanceMetrics.thisMonth
                                  .onTimeCompletion
                              }
                              %
                            </span>
                            <div className="flex items-center space-x-1">
                              {completionChange > 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600" />
                              ) : completionChange < 0 ? (
                                <TrendingDown className="h-4 w-4 text-red-600" />
                              ) : (
                                <Minus className="h-4 w-4 text-gray-600" />
                              )}
                              <span
                                className={`text-sm ${
                                  completionChange > 0
                                    ? "text-green-600"
                                    : completionChange < 0
                                    ? "text-red-600"
                                    : "text-gray-600"
                                }`}
                              >
                                {completionChange > 0 ? "+" : ""}
                                {completionChange}%
                              </span>
                            </div>
                          </div>
                          <Progress
                            value={
                              worker.performanceMetrics.thisMonth
                                .onTimeCompletion
                            }
                            className="h-2"
                          />
                          <p className="text-xs text-gray-500">
                            Last month:{" "}
                            {
                              worker.performanceMetrics.lastMonth
                                .onTimeCompletion
                            }
                            %
                          </p>
                        </div>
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
                        {performanceChange > 0.2 && (
                          <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-800">
                              Performance rating improved by{" "}
                              {performanceChange.toFixed(1)} points this month
                            </span>
                          </div>
                        )}
                        {worker.performanceMetrics.thisMonth.onTimeCompletion >=
                          90 && (
                          <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
                            <Clock className="h-4 w-4 text-blue-600" />
                            <span className="text-sm text-blue-800">
                              Excellent on-time completion rate of{" "}
                              {
                                worker.performanceMetrics.thisMonth
                                  .onTimeCompletion
                              }
                              %
                            </span>
                          </div>
                        )}
                        {worker.performanceMetrics.thisMonth.averageRating >=
                          4.5 && (
                          <div className="flex items-center space-x-2 p-3 bg-yellow-50 rounded-lg">
                            <Star className="h-4 w-4 text-yellow-600" />
                            <span className="text-sm text-yellow-800">
                              Outstanding average rating of{" "}
                              {worker.performanceMetrics.thisMonth.averageRating.toFixed(
                                1
                              )}
                              /5.0
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Performance metrics not available</p>
                  <p className="text-sm">
                    Complete more tasks to see detailed performance data
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Task History</CardTitle>
                </CardHeader>
                <CardContent>
                  {worker.taskHistory && worker.taskHistory.length > 0 ? (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Task</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Completed</TableHead>
                            <TableHead>Duration</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {worker.taskHistory.map((task) => (
                            <TableRow key={task.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">
                                    {task.title}
                                  </div>
                                  <div className="text-sm text-gray-500 flex items-center">
                                    <MapPin className="h-3 w-3 mr-1" />
                                    {task.location.address}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={`${getStatusBadgeColor(
                                    task.status
                                  )} text-xs`}
                                >
                                  {task.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={`${getPriorityColor(
                                    task.priority
                                  )} text-xs`}
                                >
                                  {task.priority}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {task.completedAt
                                  ? format(task.completedAt, "MMM dd, yyyy")
                                  : "-"}
                              </TableCell>
                              <TableCell>
                                {task.completedAt && task.createdAt
                                  ? `${Math.round(
                                      (task.completedAt.getTime() -
                                        task.createdAt.getTime()) /
                                        (1000 * 60 * 60)
                                    )}h`
                                  : "-"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No task history available</p>
                      <p className="text-sm">
                        Completed tasks will appear here
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
