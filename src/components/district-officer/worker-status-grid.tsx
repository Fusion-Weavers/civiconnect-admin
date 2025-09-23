"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDistanceToNow } from "date-fns";
import {
  User,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  Minus,
} from "lucide-react";
import { WorkerProfile } from "@/lib/types";

interface WorkerWithCurrentTask extends WorkerProfile {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
  };
}

interface WorkerStatusGridProps {
  workers: WorkerWithCurrentTask[];
  loading?: boolean;
  onMessageWorker?: (workerId: string) => void;
  onViewWorkerDetails?: (workerId: string) => void;
}

export function WorkerStatusGrid({
  workers,
  loading = false,
  onMessageWorker,
  onViewWorkerDetails,
}: WorkerStatusGridProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Worker Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4 animate-pulse">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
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
        return "text-red-600";
      case "High":
        return "text-orange-600";
      case "Medium":
        return "text-yellow-600";
      case "Low":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const availableWorkers = workers.filter(
    (w) => w.currentStatus === "available"
  ).length;
  const busyWorkers = workers.filter((w) => w.currentStatus === "busy").length;
  const offlineWorkers = workers.filter(
    (w) => w.currentStatus === "offline"
  ).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Worker Status
          <div className="flex items-center space-x-2 text-sm">
            <Badge variant="outline" className="text-green-600">
              {availableWorkers} available
            </Badge>
            <Badge variant="outline" className="text-yellow-600">
              {busyWorkers} busy
            </Badge>
            <Badge variant="outline" className="text-gray-600">
              {offlineWorkers} offline
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {workers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No workers assigned to this district</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.map((worker) => (
              <TooltipProvider key={worker.employeeId}>
                <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  {/* Worker Header */}
                  <div className="flex items-center justify-between mb-3">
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
                        <h4 className="font-medium text-sm">{worker.name}</h4>
                        <p className="text-xs text-gray-500">
                          {worker.position}
                        </p>
                      </div>
                    </div>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>More options</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {/* Status Badge */}
                  <div className="mb-3">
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
                  </div>

                  {/* Current Task or Stats */}
                  {worker.currentTask ? (
                    <div className="mb-3 p-2 bg-gray-50 rounded text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium truncate flex-1">
                          {worker.currentTask.title}
                        </span>
                        <span
                          className={`font-medium ${getPriorityColor(
                            worker.currentTask.priority
                          )}`}
                        >
                          {worker.currentTask.priority}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-500 mb-1">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span className="truncate">
                          {worker.currentTask.location}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Clock className="h-3 w-3 mr-1" />
                        <span>
                          Started{" "}
                          {formatDistanceToNow(worker.currentTask.assignedAt, {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3 text-xs text-gray-500">
                      <div className="flex justify-between">
                        <span>Active tasks:</span>
                        <span className="font-medium">
                          {worker.activeTasksCount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completed:</span>
                        <span className="font-medium">
                          {worker.completedTasksCount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg. time:</span>
                        <span className="font-medium">
                          {worker.averageCompletionTime.toFixed(1)}h
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Last Activity */}
                  <div className="text-xs text-gray-500 mb-3">
                    Last active:{" "}
                    {formatDistanceToNow(worker.lastActivity, {
                      addSuffix: true,
                    })}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => onMessageWorker?.(worker.employeeId)}
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Message
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Send message to {worker.name}</p>
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() =>
                            onViewWorkerDetails?.(worker.employeeId)
                          }
                        >
                          <User className="h-3 w-3 mr-1" />
                          Details
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>View {worker.name}'s profile</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </TooltipProvider>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
