"use client";

import { useState } from "react";
import { Issue, WorkerProfile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Camera,
  MessageSquare,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface CompletedTask extends Issue {
  worker?: WorkerProfile;
  completionPhotos?: string[];
  beforePhotos?: string[];
  workQuality?: "excellent" | "good" | "acceptable" | "needs_improvement";
}

interface VerificationPanelProps {
  completedTasks: CompletedTask[];
  loading?: boolean;
  onApproveTask: (taskId: string, notes?: string) => void;
  onRejectTask: (taskId: string, reason: string, feedback: string) => void;
  onRequestRework: (taskId: string, feedback: string) => void;
  onViewTaskDetails: (taskId: string) => void;
  onMessageWorker: (workerId: string) => void;
}

interface PhotoComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  beforePhotos: string[];
  afterPhotos: string[];
  title: string;
}

function PhotoComparisonModal({
  isOpen,
  onClose,
  beforePhotos,
  afterPhotos,
  title,
}: PhotoComparisonModalProps) {
  const [selectedBefore, setSelectedBefore] = useState(0);
  const [selectedAfter, setSelectedAfter] = useState(0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Photo Comparison - {title}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold mb-3 text-center">Before</h3>
            <div className="space-y-3">
              <div className="aspect-video bg-gray-100 rounded-lg border flex items-center justify-center">
                {beforePhotos.length > 0 ? (
                  <div className="text-center">
                    <Camera className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600">
                      Before Photo {selectedBefore + 1}
                    </p>
                  </div>
                ) : (
                  <div className="text-center text-gray-500">
                    <Camera className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No before photos</p>
                  </div>
                )}
              </div>
              {beforePhotos.length > 1 && (
                <div className="flex gap-2 justify-center">
                  {beforePhotos.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedBefore(index)}
                      className={`w-12 h-12 rounded border ${
                        selectedBefore === index
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200"
                      } flex items-center justify-center text-xs`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-center">After</h3>
            <div className="space-y-3">
              <div className="aspect-video bg-gray-100 rounded-lg border flex items-center justify-center">
                {afterPhotos.length > 0 ? (
                  <div className="text-center">
                    <Camera className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600">
                      After Photo {selectedAfter + 1}
                    </p>
                  </div>
                ) : (
                  <div className="text-center text-gray-500">
                    <Camera className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No after photos</p>
                  </div>
                )}
              </div>
              {afterPhotos.length > 1 && (
                <div className="flex gap-2 justify-center">
                  {afterPhotos.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedAfter(index)}
                      className={`w-12 h-12 rounded border ${
                        selectedAfter === index
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200"
                      } flex items-center justify-center text-xs`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: CompletedTask | null;
  onApprove: (notes?: string) => void;
  onReject: (reason: string, feedback: string) => void;
  onRequestRework: (feedback: string) => void;
}

function VerificationModal({
  isOpen,
  onClose,
  task,
  onApprove,
  onReject,
  onRequestRework,
}: VerificationModalProps) {
  const [action, setAction] = useState<"approve" | "reject" | "rework" | null>(
    null
  );
  const [notes, setNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [showPhotoComparison, setShowPhotoComparison] = useState(false);

  if (!task) return null;

  const handleSubmit = () => {
    switch (action) {
      case "approve":
        onApprove(notes);
        break;
      case "reject":
        onReject(rejectionReason, notes);
        break;
      case "rework":
        onRequestRework(notes);
        break;
    }
    setAction(null);
    setNotes("");
    setRejectionReason("");
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Verify Completed Task</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Task Details */}
            <div>
              <h3 className="font-semibold mb-2">Task Details</h3>
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">{task.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    {task.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{task.location.address}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>
                        Completed{" "}
                        {task.completedAt &&
                          formatDistanceToNow(new Date(task.completedAt), {
                            addSuffix: true,
                          })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Worker Information */}
            {task.worker && (
              <div>
                <h3 className="font-semibold mb-2">Completed By</h3>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {task.worker.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{task.worker.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {task.worker.position} • {task.worker.department}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Completion Notes */}
            {task.completionNotes && (
              <div>
                <h3 className="font-semibold mb-2">Worker Notes</h3>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm">{task.completionNotes}</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Photo Evidence */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Photo Evidence</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPhotoComparison(true)}
                  disabled={
                    !task.images.length && !task.completionImages?.length
                  }
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Compare Photos
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2">
                    Before ({task.images.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {task.images.slice(0, 4).map((_, index) => (
                      <div
                        key={index}
                        className="aspect-square bg-gray-100 rounded border flex items-center justify-center"
                      >
                        <Camera className="h-6 w-6 text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">
                    After ({task.completionImages?.length || 0})
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(task.completionImages || [])
                      .slice(0, 4)
                      .map((_, index) => (
                        <div
                          key={index}
                          className="aspect-square bg-gray-100 rounded border flex items-center justify-center"
                        >
                          <Camera className="h-6 w-6 text-gray-400" />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Actions */}
            <div>
              <h3 className="font-semibold mb-3">Verification Decision</h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <Button
                  variant={action === "approve" ? "default" : "outline"}
                  onClick={() => setAction("approve")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <ThumbsUp className="h-5 w-5" />
                  <span>Approve</span>
                </Button>

                <Button
                  variant={action === "rework" ? "default" : "outline"}
                  onClick={() => setAction("rework")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>Request Rework</span>
                </Button>

                <Button
                  variant={action === "reject" ? "destructive" : "outline"}
                  onClick={() => setAction("reject")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <ThumbsDown className="h-5 w-5" />
                  <span>Reject</span>
                </Button>
              </div>

              {action === "reject" && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="rejection-reason">Rejection Reason</Label>
                    <select
                      id="rejection-reason"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Select a reason...</option>
                      <option value="incomplete_work">
                        Work is incomplete
                      </option>
                      <option value="poor_quality">Poor quality work</option>
                      <option value="wrong_location">Wrong location</option>
                      <option value="safety_concerns">Safety concerns</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              )}

              {action && (
                <div className="mt-4">
                  <Label htmlFor="verification-notes">
                    {action === "approve"
                      ? "Approval Notes (Optional)"
                      : "Feedback"}
                  </Label>
                  <Textarea
                    id="verification-notes"
                    placeholder={
                      action === "approve"
                        ? "Add any additional notes about the completed work..."
                        : action === "rework"
                        ? "Explain what needs to be fixed or improved..."
                        : "Provide detailed feedback about why this work is being rejected..."
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!action || (action === "reject" && !rejectionReason)}
              className={
                action === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : action === "reject"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-orange-600 hover:bg-orange-700"
              }
            >
              {action === "approve" && "Approve Task"}
              {action === "reject" && "Reject Task"}
              {action === "rework" && "Request Rework"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PhotoComparisonModal
        isOpen={showPhotoComparison}
        onClose={() => setShowPhotoComparison(false)}
        beforePhotos={task.images}
        afterPhotos={task.completionImages || []}
        title={task.title}
      />
    </>
  );
}

export function VerificationPanel({
  completedTasks,
  loading = false,
  onApproveTask,
  onRejectTask,
  onRequestRework,
  onViewTaskDetails,
  onMessageWorker,
}: VerificationPanelProps) {
  const [selectedTask, setSelectedTask] = useState<CompletedTask | null>(null);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);

  const handleVerifyTask = (task: CompletedTask) => {
    setSelectedTask(task);
    setVerificationModalOpen(true);
  };

  const handleApprove = (notes?: string) => {
    if (selectedTask) {
      onApproveTask(selectedTask.id, notes);
    }
  };

  const handleReject = (reason: string, feedback: string) => {
    if (selectedTask) {
      onRejectTask(selectedTask.id, reason, feedback);
    }
  };

  const handleRequestRework = (feedback: string) => {
    if (selectedTask) {
      onRequestRework(selectedTask.id, feedback);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Verification Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                  <div className="flex items-center gap-4 mb-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              Verification Queue
              <Badge variant="secondary">{completedTasks.length}</Badge>
            </CardTitle>
            {completedTasks.length > 0 && (
              <div className="text-sm text-muted-foreground">
                {completedTasks.length} task
                {completedTasks.length !== 1 ? "s" : ""} awaiting verification
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {completedTasks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No tasks to verify</p>
              <p className="text-sm">
                Completed tasks will appear here for verification
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedTasks.map((task) => (
                <Card
                  key={task.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">
                          {task.title}
                        </h3>
                        <p className="text-muted-foreground text-sm line-clamp-2 mb-2">
                          {task.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{task.location.address}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>
                              Completed{" "}
                              {task.completedAt &&
                                formatDistanceToNow(
                                  new Date(task.completedAt),
                                  { addSuffix: true }
                                )}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    </div>

                    {task.worker && (
                      <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {task.worker.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium text-sm">
                            {task.worker.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {task.worker.position} • {task.worker.department}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            onMessageWorker(task.worker!.employeeId)
                          }
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    {task.completionNotes && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-200">
                        <p className="text-sm font-medium mb-1">
                          Worker Notes:
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {task.completionNotes}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          <span>Before: {task.images.length} photos</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          <span>
                            After: {task.completionImages?.length || 0} photos
                          </span>
                        </div>
                      </div>
                    </div>

                    <Separator className="my-4" />

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewTaskDetails(task.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleVerifyTask(task)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Verify Task
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <VerificationModal
        isOpen={verificationModalOpen}
        onClose={() => {
          setVerificationModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onApprove={handleApprove}
        onReject={handleReject}
        onRequestRework={handleRequestRework}
      />
    </>
  );
}
