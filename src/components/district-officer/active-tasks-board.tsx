"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Issue, IssueStatus, WorkerProfile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MoreVertical, Eye, Clock, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface TaskWithWorker extends Issue {
  worker?: WorkerProfile;
}

const statusColumns: { status: IssueStatus; title: string }[] = [
  { status: "Assigned", title: "Assigned" },
  { status: "In Progress", title: "In Progress" },
];

const priorityStyles: Record<string, string> = {
  High: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  Critical: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  Low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
};

function TaskCard({ task, onViewTask, onReassignTask, onUpdateTaskStatus }: { task: TaskWithWorker; onViewTask: (id: string) => void; onReassignTask: (id: string) => void; onUpdateTaskStatus: (id: string, status: IssueStatus) => void; }) {
  return (
    <Card className="bg-white/80 dark:bg-slate-900/80 group shadow-md">
      <CardContent className="p-3">
        <div className="flex justify-between items-start">
            <p className="font-semibold text-sm mb-2 pr-2">{task.title}</p>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                        <MoreVertical className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewTask(task.id)}>
                        <Eye className="h-4 w-4 mr-2" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onReassignTask(task.id)}>
                        <User className="h-4 w-4 mr-2" /> Reassign
                    </DropdownMenuItem>
                    {task.status === 'Assigned' && (
                        <DropdownMenuItem onClick={() => onUpdateTaskStatus(task.id, "In Progress")}>
                            <Clock className="h-4 w-4 mr-2" /> Mark In Progress
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{task.description}</p>
        <Badge variant="outline" className={cn('font-semibold', priorityStyles[task.priority])}>{task.priority}</Badge>
        {task.worker && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
            <Avatar className="h-6 w-6">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${task.worker.name}`} />
              <AvatarFallback className="text-xs">{task.worker.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
            </Avatar>
            <p className="text-xs font-medium text-muted-foreground">{task.worker.name}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ActiveTasksBoard({ tasks, loading, onViewTask, onReassignTask, onUpdateTaskStatus }: { tasks: TaskWithWorker[], workers: WorkerProfile[], loading?: boolean; onViewTask: (id: string) => void; onMessageWorker: (id: string) => void; onUpdateTaskStatus: (id: string, status: IssueStatus) => void; onReassignTask: (id: string) => void; }) {
  const tasksByStatus = {
    Assigned: tasks.filter(t => t.status === 'Assigned'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
  };

  return (
    <Card className="backdrop-blur-md bg-white/60 dark:bg-slate-900/60 shadow-2xl rounded-2xl border-0">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Active Tasks Board</CardTitle>
        <CardDescription className="text-gray-500 dark:text-gray-400">Track the progress of assigned tasks in real-time.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {statusColumns.map(column => (
            <div key={column.status} className="bg-gray-50/50 dark:bg-slate-900/50 rounded-xl p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-foreground">{column.title}</h3>
                <Badge variant="secondary">{tasksByStatus[column.status].length}</Badge>
              </div>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {loading ? [...Array(2)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)
                : tasksByStatus[column.status].length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground text-sm">
                        <p>No {column.title.toLowerCase()} tasks</p>
                    </div>
                )
                : tasksByStatus[column.status].map(task => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onViewTask={onViewTask}
                    onReassignTask={onReassignTask}
                    onUpdateTaskStatus={onUpdateTaskStatus}
                />
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}