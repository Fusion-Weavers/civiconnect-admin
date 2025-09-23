"use client";

import { useState, useEffect } from "react";
import { Issue, WorkerProfile, IssuePriority } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MapPin,
  Clock,
  AlertTriangle,
  User,
  Phone,
  CheckCircle,
  XCircle,
  Calendar,
  Navigation,
} from "lucide-react";
import useMobile from "@/hooks/use-mobile";
import { formatDistanceToNow } from "date-fns";

interface TaskAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  issue: Issue | null;
  availableWorkers: WorkerProfile[];
  onAssignTask: (
    issueId: string,
    workerId: string,
    priority: IssuePriority,
    notes?: string,
    deadline?: Date
  ) => void;
  loading?: boolean;
}

const priorityConfig = {
  Critical: { color: "destructive", icon: AlertTriangle, urgency: 4 },
  High: { color: "orange", icon: AlertTriangle, urgency: 3 },
  Medium: { color: "yellow", icon: Clock, urgency: 2 },
  Low: { color: "green", icon: Clock, urgency: 1 },
} as const;

const getPriorityColor = (priority: IssuePriority) => {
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

const getStatusColor = (status: WorkerProfile["currentStatus"]) => {
  switch (status) {
    case "available":
      return "text-green-600";
    case "busy":
      return "text-orange-600";
    case "offline":
      return "text-gray-500";
    default:
      return "text-gray-500";
  }
};

const getStatusIcon = (status: WorkerProfile["currentStatus"]) => {
  switch (status) {
    case "available":
      return CheckCircle;
    case "busy":
      return Clock;
    case "offline":
      return XCircle;
    default:
      return XCircle;
  }
};

// Calculate distance between two points (simplified)
const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) => {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export function TaskAssignmentModal({
  isOpen,
  onClose,
  issue,
  availableWorkers,
  onAssignTask,
  loading = false,
}: TaskAssignmentModalProps) {
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [taskPriority, setTaskPriority] = useState<IssuePriority>("Medium");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [deadline, setDeadline] = useState<string>("");
  const [sortBy, setSortBy] = useState<
    "distance" | "availability" | "performance"
  >("distance");
  const isMobile = useMobile();

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen && issue) {
      setTaskPriority(issue.priority);
      setSelectedWorkerId("");
      setAssignmentNotes("");
      setDeadline("");
    }
  }, [isOpen, issue]);

  if (!issue) return null;

  // Sort workers based on selected criteria
  const sortedWorkers = [...availableWorkers].sort((a, b) => {
    switch (sortBy) {
      case "distance":
        // Mock distance calculation - in real app, use actual coordinates
        const distanceA = Math.random() * 10; // Mock distance
        const distanceB = Math.random() * 10;
        return distanceA - distanceB;
      case "availability":
        if (a.currentStatus === "available" && b.currentStatus !== "available")
          return -1;
        if (b.currentStatus === "available" && a.currentStatus !== "available")
          return 1;
        return a.activeTasksCount - b.activeTasksCount;
      case "performance":
        return a.averageCompletionTime - b.averageCompletionTime;
      default:
        return 0;
    }
  });

  const handleAssign = () => {
    if (!selectedWorkerId) return;

    const deadlineDate = deadline ? new Date(deadline) : undefined;
    onAssignTask(
      issue.id,
      selectedWorkerId,
      taskPriority,
      assignmentNotes,
      deadlineDate
    );
    onClose();
  };

  const selectedWorker = availableWorkers.find(
    (w) => w.employeeId === selectedWorkerId
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Task to Worker</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issue Details */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2">Issue Details</h3>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">{issue.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {issue.description}
                      </p>
                    </div>
                    <Badge className={getPriorityColor(issue.priority)}>
                      {issue.priority}
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{issue.location.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Reported{" "}
                        {formatDistanceToNow(new Date(issue.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {typeof issue.category === "string"
                          ? issue.category.replace(/([A-Z])/g, " $1").trim()
                          : `${issue.category.main} - ${issue.category.sub}`}
                      </span>
                    </div>
                  </div>

                  {issue.images.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium mb-2">
                        Attached Photos ({issue.images.length})
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {issue.images.slice(0, 4).map((image, index) => (
                          <div
                            key={index}
                            className="aspect-square bg-gray-100 rounded border flex items-center justify-center text-xs text-muted-foreground"
                          >
                            Photo {index + 1}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Assignment Configuration */}
            <div>
              <h3 className="font-semibold text-lg mb-2">
                Assignment Configuration
              </h3>
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div>
                    <Label htmlFor="priority">Task Priority</Label>
                    <Select
                      value={taskPriority}
                      onValueChange={(value: IssuePriority) =>
                        setTaskPriority(value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low Priority</SelectItem>
                        <SelectItem value="Medium">Medium Priority</SelectItem>
                        <SelectItem value="High">High Priority</SelectItem>
                        <SelectItem value="Critical">
                          Critical Priority
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="deadline">Deadline (Optional)</Label>
                    <input
                      type="datetime-local"
                      id="deadline"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">Assignment Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add any specific instructions or notes for the worker..."
                      value={assignmentNotes}
                      onChange={(e) => setAssignmentNotes(e.target.value)}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Worker Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Select Worker</h3>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === "distance" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy("distance")}
                  className={isMobile ? "flex-1" : ""}
                >
                  <Navigation className="h-4 w-4 mr-1" />
                  Distance
                </Button>
                <Button
                  variant={sortBy === "availability" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy("availability")}
                >
                  Availability
                </Button>
                <Button
                  variant={sortBy === "performance" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy("performance")}
                >
                  Performance
                </Button>
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {sortedWorkers.map((worker) => {
                const StatusIcon = getStatusIcon(worker.currentStatus);
                const isSelected = selectedWorkerId === worker.employeeId;
                const isAvailable = worker.currentStatus === "available";

                return (
                  <Card
                    key={worker.employeeId}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? "ring-2 ring-blue-500 bg-blue-50"
                        : "hover:shadow-md"
                    } ${!isAvailable ? "opacity-60" : ""}`}
                    onClick={() => setSelectedWorkerId(worker.employeeId)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {worker.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium truncate">
                              {worker.name}
                            </h4>
                            <StatusIcon
                              className={`h-4 w-4 ${getStatusColor(
                                worker.currentStatus
                              )}`}
                            />
                          </div>

                          <p className="text-sm text-muted-foreground mb-2">
                            {worker.position}
                          </p>

                          {!isMobile && (
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-muted-foreground">
                                  Active Tasks:
                                </span>
                                <span className="ml-1 font-medium">
                                  {worker.activeTasksCount}
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Avg Time:
                                </span>
                                <span className="ml-1 font-medium">
                                  {worker.averageCompletionTime}h
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Completed:
                                </span>
                                <span className="ml-1 font-medium">
                                  {worker.completedTasksCount}
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  Distance:
                                </span>
                                <span className="ml-1 font-medium">
                                  {(Math.random() * 10).toFixed(1)} mi
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <span>{worker.phone}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <CheckCircle className="h-5 w-5 text-blue-600" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {selectedWorker && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">Selected Worker</h4>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {selectedWorker.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {selectedWorker.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {selectedWorker.position} • {selectedWorker.department}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedWorkerId || loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Assigning..." : "Assign Task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
