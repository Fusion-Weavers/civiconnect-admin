"use client";

import { useState, useEffect } from "react";
import { Issue, WorkerProfile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Star,
  MessageSquare,
  Eye,
  FileText,
  AlertCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { VerificationService } from "@/lib/verification-service";
import { useToast } from "@/hooks/use-toast";

interface QualityMetrics {
  totalVerifications: number;
  approvalRate: number;
  reworkRate: number;
  rejectionRate: number;
  averageVerificationTime: number; // in minutes
  qualityTrend: "improving" | "declining" | "stable";
}

interface ReworkRequest {
  id: string;
  issueId: string;
  workerId: string;
  requestedBy: string;
  requestedAt: Date;
  reason: string;
  feedback: string;
  status: "pending" | "in_progress" | "completed" | "escalated";
  priority: "low" | "medium" | "high" | "critical";
  estimatedCompletion?: Date;
  actualCompletion?: Date;
}

interface QualityControlWorkflowProps {
  issues: Issue[];
  workers: WorkerProfile[];
  reworkRequests: ReworkRequest[];
  qualityMetrics: QualityMetrics;
  currentOfficerId: string;
  onUpdateReworkStatus: (
    requestId: string,
    status: ReworkRequest["status"]
  ) => void;
  onEscalateRework: (requestId: string, reason: string) => void;
  onMessageWorker: (workerId: string) => void;
  onViewIssueDetails: (issueId: string) => void;
}

interface ReworkDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  reworkRequest: ReworkRequest | null;
  issue: Issue | null;
  worker: WorkerProfile | null;
  onUpdateStatus: (status: ReworkRequest["status"]) => void;
  onEscalate: (reason: string) => void;
  onMessageWorker: () => void;
}

function ReworkDetailsModal({
  isOpen,
  onClose,
  reworkRequest,
  issue,
  worker,
  onUpdateStatus,
  onEscalate,
  onMessageWorker,
}: ReworkDetailsModalProps) {
  const [escalationReason, setEscalationReason] = useState("");
  const [showEscalation, setShowEscalation] = useState(false);
  const { toast } = useToast();

  if (!reworkRequest || !issue || !worker) return null;

  const handleStatusUpdate = (newStatus: ReworkRequest["status"]) => {
    onUpdateStatus(newStatus);
    toast({
      title: "Status Updated",
      description: `Rework request status updated to ${newStatus.replace(
        "_",
        " "
      )}`,
    });
    onClose();
  };

  const handleEscalation = () => {
    if (!escalationReason.trim()) {
      toast({
        title: "Escalation Reason Required",
        description: "Please provide a reason for escalation",
        variant: "destructive",
      });
      return;
    }

    onEscalate(escalationReason);
    toast({
      title: "Rework Escalated",
      description: "The rework request has been escalated to management",
    });
    setEscalationReason("");
    setShowEscalation(false);
    onClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "escalated":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "text-red-600";
      case "high":
        return "text-orange-600";
      case "medium":
        return "text-yellow-600";
      default:
        return "text-green-600";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-orange-600" />
            Rework Request Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge className={getStatusColor(reworkRequest.status)}>
                {reworkRequest.status.replace("_", " ").toUpperCase()}
              </Badge>
              <Badge
                variant="outline"
                className={getPriorityColor(reworkRequest.priority)}
              >
                {reworkRequest.priority.toUpperCase()} PRIORITY
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              Requested{" "}
              {formatDistanceToNow(reworkRequest.requestedAt, {
                addSuffix: true,
              })}
            </div>
          </div>

          {/* Issue Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Issue Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold">{issue.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {issue.description}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>📍 {issue.location.address}</span>
                  <span>🏷️ {issue.category}</span>
                  <span>⚡ {issue.priority} Priority</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Worker Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Assigned Worker</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-blue-100 text-blue-700">
                    {worker.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{worker.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {worker.position} • {worker.department}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    📞 {worker.phone}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">Performance</div>
                  <div className="text-xs text-muted-foreground">
                    {worker.completedTasksCount} completed
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {worker.averageCompletionTime}h avg
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={onMessageWorker}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Rework Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rework Request</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">
                    Reason for Rework
                  </Label>
                  <p className="text-sm bg-orange-50 p-3 rounded-lg border border-orange-200 mt-1">
                    {reworkRequest.reason}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">
                    Detailed Feedback
                  </Label>
                  <p className="text-sm bg-blue-50 p-3 rounded-lg border border-blue-200 mt-1">
                    {reworkRequest.feedback}
                  </p>
                </div>
                {reworkRequest.estimatedCompletion && (
                  <div>
                    <Label className="text-sm font-medium">
                      Estimated Completion
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatDistanceToNow(reworkRequest.estimatedCompletion, {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="text-sm">
                    <span className="font-medium">Issue Created:</span>{" "}
                    {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                  </div>
                </div>
                {issue.assignedAt && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="text-sm">
                      <span className="font-medium">Task Assigned:</span>{" "}
                      {formatDistanceToNow(issue.assignedAt, {
                        addSuffix: true,
                      })}
                    </div>
                  </div>
                )}
                {issue.completedAt && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="text-sm">
                      <span className="font-medium">Initially Completed:</span>{" "}
                      {formatDistanceToNow(issue.completedAt, {
                        addSuffix: true,
                      })}
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div className="text-sm">
                    <span className="font-medium">Rework Requested:</span>{" "}
                    {formatDistanceToNow(reworkRequest.requestedAt, {
                      addSuffix: true,
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-3 block">
                    Update Status
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate("in_progress")}
                      disabled={reworkRequest.status === "in_progress"}
                      className="flex items-center gap-2"
                    >
                      <Clock className="h-4 w-4" />
                      Mark In Progress
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate("completed")}
                      disabled={reworkRequest.status === "completed"}
                      className="flex items-center gap-2 text-green-700 border-green-200 hover:bg-green-50"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Mark Completed
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-medium mb-3 block">
                    Escalation
                  </Label>
                  {!showEscalation ? (
                    <Button
                      variant="outline"
                      onClick={() => setShowEscalation(true)}
                      className="text-red-700 border-red-200 hover:bg-red-50"
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Escalate to Management
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Explain why this rework request needs to be escalated..."
                        value={escalationReason}
                        onChange={(e) => setEscalationReason(e.target.value)}
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleEscalation}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Escalate
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowEscalation(false);
                            setEscalationReason("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function QualityControlWorkflow({
  issues,
  workers,
  reworkRequests,
  qualityMetrics,
  currentOfficerId,
  onUpdateReworkStatus,
  onEscalateRework,
  onMessageWorker,
  onViewIssueDetails,
}: QualityControlWorkflowProps) {
  const [selectedRework, setSelectedRework] = useState<ReworkRequest | null>(
    null
  );
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const filteredReworkRequests = reworkRequests.filter((request) => {
    if (filterStatus !== "all" && request.status !== filterStatus) return false;
    if (filterPriority !== "all" && request.priority !== filterPriority)
      return false;
    return true;
  });

  const handleViewDetails = (reworkRequest: ReworkRequest) => {
    setSelectedRework(reworkRequest);
    setDetailsModalOpen(true);
  };

  const handleUpdateStatus = (status: ReworkRequest["status"]) => {
    if (selectedRework) {
      onUpdateReworkStatus(selectedRework.id, status);
    }
  };

  const handleEscalate = (reason: string) => {
    if (selectedRework) {
      onEscalateRework(selectedRework.id, reason);
    }
  };

  const getSelectedIssue = () => {
    if (!selectedRework) return null;
    return issues.find((issue) => issue.id === selectedRework.issueId) || null;
  };

  const getSelectedWorker = () => {
    if (!selectedRework) return null;
    const issue = getSelectedIssue();
    if (!issue?.assignedTo) return null;
    return (
      workers.find((worker) => worker.employeeId === issue.assignedTo) || null
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "in_progress":
        return <RotateCcw className="h-4 w-4 text-blue-600" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "escalated":
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-green-100 text-green-800 border-green-200";
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Quality Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Verifications
                  </p>
                  <p className="text-2xl font-bold">
                    {qualityMetrics.totalVerifications}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Approval Rate
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {(qualityMetrics.approvalRate * 100).toFixed(1)}%
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Rework Rate
                  </p>
                  <p className="text-2xl font-bold text-orange-600">
                    {(qualityMetrics.reworkRate * 100).toFixed(1)}%
                  </p>
                </div>
                <RotateCcw className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Quality Trend
                  </p>
                  <div className="flex items-center gap-1">
                    {qualityMetrics.qualityTrend === "improving" ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : qualityMetrics.qualityTrend === "declining" ? (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    ) : (
                      <div className="h-4 w-4 bg-gray-400 rounded-full" />
                    )}
                    <span className="text-sm font-medium capitalize">
                      {qualityMetrics.qualityTrend}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Rework Requests */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-orange-600" />
                Rework Requests
                <Badge variant="secondary">
                  {filteredReworkRequests.length}
                </Badge>
              </CardTitle>
              <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={filterPriority}
                  onValueChange={setFilterPriority}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredReworkRequests.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No rework requests</p>
                <p className="text-sm">
                  {filterStatus !== "all" || filterPriority !== "all"
                    ? "No requests match the current filters"
                    : "All work is meeting quality standards"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReworkRequests.map((request) => {
                  const issue = issues.find((i) => i.id === request.issueId);
                  const worker = issue?.assignedTo
                    ? workers.find((w) => w.employeeId === issue.assignedTo)
                    : null;

                  return (
                    <Card
                      key={request.id}
                      className="hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold">
                                {issue?.title || "Unknown Issue"}
                              </h3>
                              <Badge
                                className={getPriorityColor(request.priority)}
                              >
                                {request.priority.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {issue?.description || "No description available"}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>📍 {issue?.location.address}</span>
                              <span>👤 {worker?.name || "Unknown Worker"}</span>
                              <span>
                                🕒 Requested{" "}
                                {formatDistanceToNow(request.requestedAt, {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(request.status)}
                            <Badge variant="outline" className="capitalize">
                              {request.status.replace("_", " ")}
                            </Badge>
                          </div>
                        </div>

                        <div className="bg-orange-50 p-3 rounded-lg border border-orange-200 mb-4">
                          <p className="text-sm font-medium text-orange-900 mb-1">
                            Rework Reason:
                          </p>
                          <p className="text-sm text-orange-800">
                            {request.reason}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(request)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          {worker && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onMessageWorker(worker.employeeId)}
                            >
                              <MessageSquare className="h-4 w-4 mr-2" />
                              Message Worker
                            </Button>
                          )}
                          {issue && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onViewIssueDetails(issue.id)}
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              View Issue
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ReworkDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedRework(null);
        }}
        reworkRequest={selectedRework}
        issue={getSelectedIssue()}
        worker={getSelectedWorker()}
        onUpdateStatus={handleUpdateStatus}
        onEscalate={handleEscalate}
        onMessageWorker={() => {
          const worker = getSelectedWorker();
          if (worker) {
            onMessageWorker(worker.employeeId);
          }
        }}
      />
    </>
  );
}
