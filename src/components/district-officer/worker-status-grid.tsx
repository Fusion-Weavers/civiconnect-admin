"use client";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { Briefcase, Calendar, CheckCircle, Clock, MapPin, Minus } from "lucide-react";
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

export function WorkerStatusGrid({ workers }: { workers: WorkerWithCurrentTask[]; }) {
  
  const getStatusColor = (status: WorkerProfile["currentStatus"]) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800 border-green-200";
      case "busy": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: WorkerProfile["currentStatus"]) => {
    switch (status) {
      case "available": return <CheckCircle className="h-4 w-4 mr-1 text-green-600" />;
      case "busy": return <Clock className="h-4 w-4 mr-1 text-yellow-800" />;
      default: return <Minus className="h-4 w-4 mr-1 text-gray-600" />;
    }
  };
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical": return "text-red-500";
      case "High": return "text-orange-500";
      case "Medium": return "text-yellow-500";
      default: return "text-green-500";
    }
  };

  return (
    <div className="flex flex-wrap gap-4">
      {workers.map((worker) => (
        <div key={worker.employeeId} className="flex-1 min-w-[320px] bg-card border rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${worker.name}`} />
                  <AvatarFallback>{worker.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-foreground">{worker.name}</h4>
                  <p className="text-xs text-muted-foreground">{worker.position}</p>
                </div>
              </div>
              <Badge className={getStatusColor(worker.currentStatus)}>
                {getStatusIcon(worker.currentStatus)}
                <span className="capitalize">{worker.currentStatus}</span>
              </Badge>
            </div>
            
            <div className="border-t border-b py-3 my-3 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                    <span>Active tasks:</span>
                    <span className="font-semibold text-foreground">{worker.activeTasksCount}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                    <span>Completed:</span>
                    <span className="font-semibold text-foreground">{worker.completedTasksCount}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                    <span>Avg. time:</span>
                    <span className="font-semibold text-foreground">{worker.averageCompletionTime.toFixed(1)}h</span>
                </div>
                {worker.currentStatus === 'busy' && (
                    <div className="pt-2 mt-2 border-t space-y-1">
                        <div className="flex items-center text-muted-foreground">
                            <Briefcase className="h-4 w-4 mr-2" />
                            <span className="font-semibold text-foreground mr-2">{worker.activeTasksCount} active task</span>
                            <span className={`font-bold text-xs ${getPriorityColor(worker.currentTask?.priority || 'Medium')}`}>{worker.currentTask?.priority}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                            <MapPin className="h-4 w-4 mr-2" />
                            <span>{worker.currentTask?.location || "Various locations"}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Started {formatDistanceToNow(worker.currentTask?.assignedAt || new Date())} ago</span>
                        </div>
                    </div>
                )}
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last active: {formatDistanceToNow(new Date(worker.lastActivity), { addSuffix: true })}</span>
                <div className="flex gap-2">
                    <Button size="sm" variant="outline">Message</Button>
                    <Button size="sm" variant="outline">Details</Button>
                </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}