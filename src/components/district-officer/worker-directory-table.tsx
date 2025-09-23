"use client";

import { useState } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDistanceToNow } from "date-fns";
import {
  MoreHorizontal,
  User,
  MessageCircle,
  UserPlus,
  Clock,
  CheckCircle,
  AlertCircle,
  Minus,
  Phone,
  MapPin,
  TrendingUp,
  TrendingDown,
  Star,
} from "lucide-react";
import { WorkerProfile } from "@/lib/types";

interface WorkerWithExtendedData extends WorkerProfile {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
    estimatedCompletion?: Date;
  };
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

interface WorkerDirectoryTableProps {
  workers: WorkerWithExtendedData[];
  loading?: boolean;
  onViewProfile?: (workerId: string) => void;
  onMessageWorker?: (workerId: string) => void;
  onAssignTask?: (workerId: string) => void;
  onUpdateStatus?: (
    workerId: string,
    status: WorkerProfile["currentStatus"]
  ) => void;
}

export function WorkerDirectoryTable({
  workers,
  loading = false,
  onViewProfile,
  onMessageWorker,
  onAssignTask,
  onUpdateStatus,
}: WorkerDirectoryTableProps) {
  const [sortBy, setSortBy] = useState<
    "name" | "status" | "performance" | "lastActivity"
  >("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Worker Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
                <div className="w-20 h-6 bg-gray-200 rounded"></div>
                <div className="w-24 h-8 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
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
        return <CheckCircle className="h-3 w-3" />;
      case "busy":
        return <Clock className="h-3 w-3" />;
      case "offline":
        return <Minus className="h-3 w-3" />;
      default:
        return <AlertCircle className="h-3 w-3" />;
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

  const getPerformanceTrend = (current: number, previous: number) => {
    if (current > previous) {
      return { icon: TrendingUp, color: "text-green-600", direction: "up" };
    } else if (current < previous) {
      return { icon: TrendingDown, color: "text-red-600", direction: "down" };
    }
    return { icon: Minus, color: "text-gray-600", direction: "stable" };
  };

  const sortedWorkers = [...workers].sort((a, b) => {
    let aValue: any, bValue: any;

    switch (sortBy) {
      case "name":
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case "status":
        aValue = a.currentStatus;
        bValue = b.currentStatus;
        break;
      case "performance":
        aValue = a.performanceMetrics?.thisMonth.averageRating || 0;
        bValue = b.performanceMetrics?.thisMonth.averageRating || 0;
        break;
      case "lastActivity":
        aValue = a.lastActivity.getTime();
        bValue = b.lastActivity.getTime();
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Worker Directory
          <div className="text-sm text-muted-foreground">
            {workers.length} workers total
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {workers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No workers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      if (sortBy === "name") {
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                      } else {
                        setSortBy("name");
                        setSortOrder("asc");
                      }
                    }}
                  >
                    Worker
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      if (sortBy === "status") {
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                      } else {
                        setSortBy("status");
                        setSortOrder("asc");
                      }
                    }}
                  >
                    Status
                  </TableHead>
                  <TableHead>Current Task</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      if (sortBy === "performance") {
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                      } else {
                        setSortBy("performance");
                        setSortOrder("desc");
                      }
                    }}
                  >
                    Performance
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      if (sortBy === "lastActivity") {
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                      } else {
                        setSortBy("lastActivity");
                        setSortOrder("desc");
                      }
                    }}
                  >
                    Last Activity
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedWorkers.map((worker) => {
                  const performanceTrend = worker.performanceMetrics
                    ? getPerformanceTrend(
                        worker.performanceMetrics.thisMonth.averageRating,
                        worker.performanceMetrics.lastMonth.averageRating
                      )
                    : null;

                  return (
                    <TableRow
                      key={worker.employeeId}
                      className="hover:bg-gray-50"
                    >
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-10 w-10">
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
                            <div className="font-medium">{worker.name}</div>
                            <div className="text-sm text-gray-500">
                              {worker.position} • {worker.department}
                            </div>
                            <div className="text-xs text-gray-400 flex items-center mt-1">
                              <Phone className="h-3 w-3 mr-1" />
                              {worker.phone}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`${getStatusColor(
                            worker.currentStatus
                          )} text-xs`}
                        >
                          {getStatusIcon(worker.currentStatus)}
                          <span className="ml-1 capitalize">
                            {worker.currentStatus}
                          </span>
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {worker.currentTask ? (
                          <div className="space-y-1">
                            <div className="font-medium text-sm truncate max-w-[200px]">
                              {worker.currentTask.title}
                            </div>
                            <div className="flex items-center text-xs text-gray-500">
                              <MapPin className="h-3 w-3 mr-1" />
                              <span className="truncate max-w-[150px]">
                                {worker.currentTask.location}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <Badge
                                variant="outline"
                                className={`${getPriorityColor(
                                  worker.currentTask.priority
                                )} text-xs`}
                              >
                                {worker.currentTask.priority}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatDistanceToNow(
                                  worker.currentTask.assignedAt,
                                  {
                                    addSuffix: true,
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-500">
                            {worker.activeTasksCount > 0
                              ? `${worker.activeTasksCount} active task${
                                  worker.activeTasksCount > 1 ? "s" : ""
                                }`
                              : "No active tasks"}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        {worker.performanceMetrics ? (
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center">
                                <Star className="h-3 w-3 text-yellow-500 mr-1" />
                                <span className="text-sm font-medium">
                                  {worker.performanceMetrics.thisMonth.averageRating.toFixed(
                                    1
                                  )}
                                </span>
                              </div>
                              {performanceTrend && (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <performanceTrend.icon
                                        className={`h-3 w-3 ${performanceTrend.color}`}
                                      />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>
                                        {performanceTrend.direction === "up"
                                          ? "Performance improved"
                                          : performanceTrend.direction ===
                                            "down"
                                          ? "Performance declined"
                                          : "Performance stable"}
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">
                              {
                                worker.performanceMetrics.thisMonth
                                  .tasksCompleted
                              }{" "}
                              completed this month
                            </div>
                            <div className="text-xs text-gray-500">
                              {
                                worker.performanceMetrics.thisMonth
                                  .onTimeCompletion
                              }
                              % on-time
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-500">
                            {worker.completedTasksCount} total completed
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="text-sm">
                          {formatDistanceToNow(worker.lastActivity, {
                            addSuffix: true,
                          })}
                        </div>
                        <div className="text-xs text-gray-500">
                          Avg: {worker.averageCompletionTime.toFixed(1)}h
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    onMessageWorker?.(worker.employeeId)
                                  }
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Message {worker.name}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() =>
                                  onViewProfile?.(worker.employeeId)
                                }
                              >
                                <User className="h-4 w-4 mr-2" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  onAssignTask?.(worker.employeeId)
                                }
                                disabled={worker.currentStatus === "offline"}
                              >
                                <UserPlus className="h-4 w-4 mr-2" />
                                Assign Task
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() =>
                                  onUpdateStatus?.(
                                    worker.employeeId,
                                    "available"
                                  )
                                }
                                disabled={worker.currentStatus === "available"}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark Available
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  onUpdateStatus?.(worker.employeeId, "busy")
                                }
                                disabled={worker.currentStatus === "busy"}
                              >
                                <Clock className="h-4 w-4 mr-2" />
                                Mark Busy
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  onUpdateStatus?.(worker.employeeId, "offline")
                                }
                                disabled={worker.currentStatus === "offline"}
                              >
                                <Minus className="h-4 w-4 mr-2" />
                                Mark Offline
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
