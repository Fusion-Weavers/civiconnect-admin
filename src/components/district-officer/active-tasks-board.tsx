"use client";

import { useState } from "react";
import { Issue, WorkerProfile, IssueStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MapPin,
  Clock,
  AlertTriangle,
  User,
  Phone,
  MoreVertical,
  MessageSquare,
  Eye,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

interface TaskWithWorker extends Issue {
  worker?: WorkerProfile;
  estimatedCompletion?: Date;
  progressPercentage?: number;
}

interface ActiveTasksBoardProps {
  tasks: TaskWithWorker[];
  workers: WorkerProfile[];
  loading?: boolean;
  onViewTask: (taskId: string) => void;
  onMessageWorker: (workerId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: IssueStatus) => void;
  onReassignTask: (taskId: string) => void;
}

const statusColumns = [
  {
    status: "Assigned" as IssueStatus,
    title: "Assigned",
    color: "bg-blue-50 border-blue-200",
    badgeColor: "bg-blue-100 text-blue-800",
  },
  {
    status: "In Progress" as IssueStatus,
    title: "In Progress",
    color: "bg-orange-50 border-orange-200",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    status: "Completed" as IssueStatus,
    title: "Completed",
    color: "bg-green-50 border-green-200",
    badgeColor: "bg-green-100 text-green-800",
  },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "Critical":
      return "bg-red-100 text-red-800 border-red-200";
    case "High":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Low":
      return "bg-green-100 text-green-800 border-green-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const getTimeUntilDeadline = (deadline?: Date) => {
  if (!deadline) return null;
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));

  if (diffHours < 0) return { text: "Overdue", color: "text-red-600" };
  if (diffHours < 24)
    return { text: `${diffHours}h left`, color: "text-orange-600" };
  const diffDays = Math.ceil(diffHours / 24);
  return { text: `${diffDays}d left`, color: "text-muted-foreground" };
};

function TaskCard({
  task,
  onViewTask,
  onMessageWorker,
  onUpdateTaskStatus,
  onReassignTask,
}: {
  task: TaskWithWorker;
  onViewTask: (taskId: string) => void;
  onMessageWorker: (workerId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: IssueStatus) => void;
  onReassignTask: (taskId: string) => void;
}) {
  const deadline = task.estimatedCompletion
    ? getTimeUntilDeadline(task.estimatedCompletion)
    : null;

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow cursor-pointer group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm mb-1 line-clamp-2">
              {task.title}
            </h4>
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {task.description}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onViewTask(task.id)}>
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </DropdownMenuItem>
              {task.worker && (
                <DropdownMenuItem
                  onClick={() => onMessageWorker(task.worker!.employeeId)}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message Worker
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onReassignTask(task.id)}>
                <User className="h-4 w-4 mr-2" />
                Reassign Task
              </DropdownMenuItem>
              {task.status === "Assigned" && (
                <DropdownMenuItem
                  onClick={() => onUpdateTaskStatus(task.id, "In Progress")}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Mark In Progress
                </DropdownMenuItem>
              )}
              {task.status === "In Progress" && (
                <DropdownMenuItem
                  onClick={() => onUpdateTaskStatus(task.id, "Completed")}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark Completed
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <Badge className={getPriorityColor(task.priority)} variant="outline">
            {task.priority}
          </Badge>
          {deadline && (
            <Badge variant="outline" className={deadline.color}>
              <Calendar className="h-3 w-3 mr-1" />
              {deadline.text}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <MapPin className="h-3 w-3" />
          <span className="truncate">{task.location.address}</span>
        </div>

        {task.progressPercentage !== undefined &&
          task.status === "In Progress" && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{task.progressPercentage}%</span>
              </div>
              <Progress value={task.progressPercentage} className="h-2" />
            </div>
          )}

        {task.worker && (
          <div className="flex items-center gap-2 pt-2 border-t">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs">
                {task.worker.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{task.worker.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {task.worker.position}
              </p>
            </div>
            <div className="text-xs text-muted-foreground">
              {task.assignedAt &&
                formatDistanceToNow(new Date(task.assignedAt), {
                  addSuffix: true,
                })}
            </div>
          </div>
        )}

        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewTask(task.id)}
            className="flex-1 text-xs"
          >
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          {task.worker && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onMessageWorker(task.worker!.employeeId)}
              className="flex-1 text-xs"
            >
              <MessageSquare className="h-3 w-3 mr-1" />
              Message
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ActiveTasksBoard({
  tasks,
  workers,
  loading = false,
  onViewTask,
  onMessageWorker,
  onUpdateTaskStatus,
  onReassignTask,
}: ActiveTasksBoardProps) {
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | "all">(
    "all"
  );

  // Group tasks by status
  const tasksByStatus = statusColumns.reduce((acc, column) => {
    acc[column.status] = tasks.filter((task) => task.status === column.status);
    return acc;
  }, {} as Record<IssueStatus, TaskWithWorker[]>);

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "Completed").length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === "In Progress"
  ).length;
  const assignedTasks = tasks.filter((t) => t.status === "Assigned").length;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Tasks Board</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statusColumns.map((column) => (
              <div
                key={column.status}
                className={`rounded-lg border p-4 ${column.color}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-6 w-8" />
                </div>
                <div className="space-y-3">
                  {[...Array(2)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-full mb-3" />
                        <div className="flex gap-2 mb-3">
                          <Skeleton className="h-5 w-16" />
                          <Skeleton className="h-5 w-20" />
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-6 w-6 rounded-full" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Active Tasks Board</CardTitle>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Assigned ({assignedTasks})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>In Progress ({inProgressTasks})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Completed ({completedTasks})</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {totalTasks === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No active tasks</p>
            <p className="text-sm">
              Tasks will appear here once assigned to workers
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statusColumns.map((column) => {
              const columnTasks = tasksByStatus[column.status] || [];

              return (
                <div
                  key={column.status}
                  className={`rounded-lg border p-4 ${column.color}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-sm">{column.title}</h3>
                    <Badge className={column.badgeColor} variant="outline">
                      {columnTasks.length}
                    </Badge>
                  </div>

                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {columnTasks.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                          <Clock className="h-6 w-6 opacity-50" />
                        </div>
                        <p className="text-xs">
                          No {column.title.toLowerCase()} tasks
                        </p>
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onViewTask={onViewTask}
                          onMessageWorker={onMessageWorker}
                          onUpdateTaskStatus={onUpdateTaskStatus}
                          onReassignTask={onReassignTask}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
