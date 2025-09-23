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
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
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
  Star,
  Zap,
  TrendingUp,
  Award,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { VerificationService } from "@/lib/verification-service";

interface CompletedTask extends Issue {
  worker?: WorkerProfile;
  completionPhotos?: string[];
  beforePhotos?: string[];
  workQuality?: "excellent" | "good" | "acceptable" | "needs_improvement";
  urgencyLevel?: "low" | "medium" | "high" | "critical";
  citizenPriority?: number; // 1-10 scale
}

interface EnhancedVerificationPanelProps {
  completedTasks: CompletedTask[];
  loading?: boolean;
  onApproveTask: (
    taskId: string,
    notes?: string,
    qualityScore?: number
  ) => void;
  onRejectTask: (taskId: string, reason: string, feedback: string) => void;
  onRequestRework: (taskId: string, feedback: string) => void;
  onViewTaskDetails: (taskId: string) => void;
  onMessageWorker: (workerId: string) => void;
  currentOfficerId: string;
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
  const [comparisonMode, setComparisonMode] = useState<
    "side-by-side" | "overlay"
  >("side-by-side");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Photo Comparison - {title}</span>
            <div className="flex gap-2">
              <Button
                variant={
                  comparisonMode === "side-by-side" ? "default" : "outline"
                }
                size="sm"
                onClick={() => setComparisonMode("side-by-side")}
              >
                Side by Side
              </Button>
              <Button
                variant={comparisonMode === "overlay" ? "default" : "outline"}
                size="sm"
                onClick={() => setComparisonMode("overlay")}
              >
                Overlay
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {comparisonMode === "side-by-side" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3 text-center text-red-600">
                  Before
                </h3>
                <div className="space-y-3">
                  <div className="aspect-video bg-gray-100 rounded-lg border-2 border-red-200 flex items-center justify-center">
                    {beforePhotos.length > 0 ? (
                      <div className="text-center">
                        <Camera className="h-16 w-16 mx-auto mb-3 text-red-400" />
                        <p className="text-sm text-gray-600 font-medium">
                          Before Photo {selectedBefore + 1} of{" "}
                          {beforePhotos.length}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Original issue condition
                        </p>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500">
                        <Camera className="h-12 w-12 mx-auto mb-2" />
                        <p className="text-sm">No before photos</p>
                      </div>
                    )}
                  </div>
                  {beforePhotos.length > 1 && (
                    <div className="flex gap-2 justify-center flex-wrap">
                      {beforePhotos.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedBefore(index)}
                          className={`w-12 h-12 rounded border-2 ${
                            selectedBefore === index
                              ? "border-red-500 bg-red-50"
                              : "border-gray-200 hover:border-red-300"
                          } flex items-center justify-center text-xs font-medium transition-colors`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 text-center text-green-600">
                  After
                </h3>
                <div className="space-y-3">
                  <div className="aspect-video bg-gray-100 rounded-lg border-2 border-green-200 flex items-center justify-center">
                    {afterPhotos.length > 0 ? (
                      <div className="text-center">
                        <Camera className="h-16 w-16 mx-auto mb-3 text-green-400" />
                        <p className="text-sm text-gray-600 font-medium">
                          After Photo {selectedAfter + 1} of{" "}
                          {afterPhotos.length}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Completed work result
                        </p>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500">
                        <Camera className="h-12 w-12 mx-auto mb-2" />
                        <p className="text-sm">No after photos</p>
                      </div>
                    )}
                  </div>
                  {afterPhotos.length > 1 && (
                    <div className="flex gap-2 justify-center flex-wrap">
                      {afterPhotos.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedAfter(index)}
                          className={`w-12 h-12 rounded border-2 ${
                            selectedAfter === index
                              ? "border-green-500 bg-green-50"
                              : "border-gray-200 hover:border-green-300"
                          } flex items-center justify-center text-xs font-medium transition-colors`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              <h3 className="font-semibold mb-3 text-center">
                Overlay Comparison
              </h3>
              <div className="aspect-video bg-gray-100 rounded-lg border flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Eye className="h-16 w-16 mx-auto mb-3" />
                  <p className="text-sm font-medium">Overlay View</p>
                  <p className="text-xs">Before and after photos overlaid</p>
                </div>
              </div>
            </div>
          )}

          {/* Photo Analysis Summary */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">Photo Analysis</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Before Photos:</span>
                <span className="ml-2 font-medium">
                  {beforePhotos.length} images
                </span>
              </div>
              <div>
                <span className="text-blue-700">After Photos:</span>
                <span className="ml-2 font-medium">
                  {afterPhotos.length} images
                </span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Close Comparison</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface QualityAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: CompletedTask | null;
  onApprove: (notes?: string, qualityScore?: number) => void;
  onReject: (reason: string, feedback: string) => void;
  onRequestRework: (feedback: string) => void;
}

function QualityAssessmentModal({
  isOpen,
  onClose,
  task,
  onApprove,
  onReject,
  onRequestRework,
}: QualityAssessmentModalProps) {
  const [action, setAction] = useState<"approve" | "reject" | "rework" | null>(
    null
  );
  const [notes, setNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [qualityScore, setQualityScore] = useState<number>(4);
  const [showPhotoComparison, setShowPhotoComparison] = useState(false);
  const { toast } = useToast();

  if (!task) return null;

  const handleSubmit = async () => {
    try {
      switch (action) {
        case "approve":
          await onApprove(notes, qualityScore);
          toast({
            title: "Task Approved",
            description: "Task has been approved and citizen will be notified.",
          });
          break;
        case "reject":
          await onReject(rejectionReason, notes);
          toast({
            title: "Task Rejected",
            description: "Task has been rejected and worker will be notified.",
            variant: "destructive",
          });
          break;
        case "rework":
          await onRequestRework(notes);
          toast({
            title: "Rework Requested",
            description: "Worker has been notified to improve the work.",
          });
          break;
      }
      setAction(null);
      setNotes("");
      setRejectionReason("");
      setQualityScore(4);
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process verification. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getQualityScoreLabel = (score: number) => {
    switch (score) {
      case 5:
        return "Excellent";
      case 4:
        return "Good";
      case 3:
        return "Acceptable";
      case 2:
        return "Needs Improvement";
      case 1:
        return "Poor";
      default:
        return "Good";
    }
  };

  const getUrgencyColor = (urgency?: string) => {
    switch (urgency) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      default:
        return "text-green-600 bg-green-50 border-green-200";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Quality Assessment & Verification
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Task Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="col-span-2">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{task.title}</h3>
                  <p className="text-muted-foreground text-sm mb-3">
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

              <Card>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Priority</span>
                      <Badge
                        variant="outline"
                        className={getUrgencyColor(task.urgencyLevel)}
                      >
                        {task.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Category</span>
                      <Badge variant="secondary">{task.category}</Badge>
                    </div>
                    {task.citizenPriority && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          Citizen Impact
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="text-sm">
                            {task.citizenPriority}/10
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Worker Information */}
            {task.worker && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Worker Performance</h3>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-blue-100 text-blue-700">
                        {task.worker.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{task.worker.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {task.worker.position} • {task.worker.department}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-green-600">
                          {task.worker.completedTasksCount}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Completed
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-blue-600">
                          {task.worker.averageCompletionTime}h
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Avg Time
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-purple-600">
                          {(
                            (task.worker as any).approvalRate * 100 || 90
                          ).toFixed(0)}
                          %
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Approval
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Completion Details */}
            {task.completionNotes && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">
                    Worker Completion Notes
                  </h3>
                  <div className="bg-blue-50 p-3 rounded-lg border-l-4 border-blue-200">
                    <p className="text-sm">{task.completionNotes}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Photo Evidence */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Photo Evidence</h3>
                  <div className="flex gap-2">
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
                    <Button
                      variant="outline"
                      size="sm"
                      className="md:hidden"
                      onClick={() =>
                        toast({ title: "Camera access not implemented" })
                      }
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Capture
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm font-medium">
                        Before ({task.images.length})
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {task.images.slice(0, 6).map((_, index) => (
                        <div
                          key={index}
                          className="aspect-square bg-red-50 rounded border-2 border-red-200 flex items-center justify-center"
                        >
                          <Camera className="h-6 w-6 text-red-400" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium">
                        After ({task.completionImages?.length || 0})
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(task.completionImages || [])
                        .slice(0, 6)
                        .map((_, index) => (
                          <div
                            key={index}
                            className="aspect-square bg-green-50 rounded border-2 border-green-200 flex items-center justify-center"
                          >
                            <Camera className="h-6 w-6 text-green-400" />
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Assessment */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Quality Assessment</h3>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <Button
                    variant={action === "approve" ? "default" : "outline"}
                    onClick={() => setAction("approve")}
                    className="flex flex-col items-center gap-2 h-auto py-4"
                  >
                    <ThumbsUp className="h-6 w-6" />
                    <span>Approve</span>
                    <span className="text-xs opacity-75">
                      Work meets standards
                    </span>
                  </Button>

                  <Button
                    variant={action === "rework" ? "default" : "outline"}
                    onClick={() => setAction("rework")}
                    className="flex flex-col items-center gap-2 h-auto py-4"
                  >
                    <RotateCcw className="h-6 w-6" />
                    <span>Request Rework</span>
                    <span className="text-xs opacity-75">
                      Needs improvement
                    </span>
                  </Button>

                  <Button
                    variant={action === "reject" ? "destructive" : "outline"}
                    onClick={() => setAction("reject")}
                    className="flex flex-col items-center gap-2 h-auto py-4"
                  >
                    <ThumbsDown className="h-6 w-6" />
                    <span>Reject</span>
                    <span className="text-xs opacity-75">
                      Unacceptable work
                    </span>
                  </Button>
                </div>

                {action === "approve" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="quality-score">Quality Score</Label>
                      <div className="flex items-center gap-4 mt-2">
                        <Select
                          value={qualityScore.toString()}
                          onValueChange={(value) =>
                            setQualityScore(parseInt(value))
                          }
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 - Excellent</SelectItem>
                            <SelectItem value="4">4 - Good</SelectItem>
                            <SelectItem value="3">3 - Acceptable</SelectItem>
                            <SelectItem value="2">
                              2 - Needs Improvement
                            </SelectItem>
                            <SelectItem value="1">1 - Poor</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-5 w-5 ${
                                i < qualityScore
                                  ? "text-yellow-400 fill-current"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {action === "reject" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="rejection-reason">Rejection Reason</Label>
                      <Select
                        value={rejectionReason}
                        onValueChange={setRejectionReason}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a reason..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="incomplete_work">
                            Work is incomplete
                          </SelectItem>
                          <SelectItem value="poor_quality">
                            Poor quality work
                          </SelectItem>
                          <SelectItem value="wrong_location">
                            Wrong location
                          </SelectItem>
                          <SelectItem value="safety_concerns">
                            Safety concerns
                          </SelectItem>
                          <SelectItem value="incorrect_materials">
                            Incorrect materials used
                          </SelectItem>
                          <SelectItem value="not_to_specification">
                            Not to specification
                          </SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {action && (
                  <div className="mt-4">
                    <Label htmlFor="verification-notes">
                      {action === "approve"
                        ? "Approval Notes (Optional)"
                        : "Detailed Feedback"}
                    </Label>
                    <Textarea
                      id="verification-notes"
                      placeholder={
                        action === "approve"
                          ? "Add any additional notes about the completed work..."
                          : action === "rework"
                          ? "Explain specifically what needs to be improved..."
                          : "Provide detailed feedback about why this work is being rejected..."
                      }
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      className="mt-2"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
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
              {action === "approve" && "Approve & Notify Citizen"}
              {action === "reject" && "Reject & Reassign"}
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

export function EnhancedVerificationPanel({
  completedTasks,
  loading = false,
  onApproveTask,
  onRejectTask,
  onRequestRework,
  onViewTaskDetails,
  onMessageWorker,
  currentOfficerId,
}: EnhancedVerificationPanelProps) {
  const [selectedTask, setSelectedTask] = useState<CompletedTask | null>(null);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<
    "priority" | "completion_time" | "worker"
  >("priority");
  const { toast } = useToast();

  const handleVerifyTask = (task: CompletedTask) => {
    setSelectedTask(task);
    setVerificationModalOpen(true);
  };

  const handleApprove = async (notes?: string, qualityScore?: number) => {
    if (selectedTask) {
      try {
        await VerificationService.approveTask(
          selectedTask.id,
          currentOfficerId,
          notes,
          qualityScore
        );
        onApproveTask(selectedTask.id, notes, qualityScore);
      } catch (error) {
        throw error;
      }
    }
  };

  const handleReject = async (reason: string, feedback: string) => {
    if (selectedTask) {
      try {
        await VerificationService.rejectTask(
          selectedTask.id,
          currentOfficerId,
          reason,
          feedback
        );
        onRejectTask(selectedTask.id, reason, feedback);
      } catch (error) {
        throw error;
      }
    }
  };

  const handleRequestRework = async (feedback: string) => {
    if (selectedTask) {
      try {
        await VerificationService.requestRework(
          selectedTask.id,
          currentOfficerId,
          feedback
        );
        onRequestRework(selectedTask.id, feedback);
      } catch (error) {
        throw error;
      }
    }
  };

  const sortedTasks = [...completedTasks].sort((a, b) => {
    switch (sortBy) {
      case "priority":
        const priorityOrder = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        return (
          (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0)
        );
      case "completion_time":
        return (
          new Date(b.completedAt || 0).getTime() -
          new Date(a.completedAt || 0).getTime()
        );
      case "worker":
        return (a.worker?.name || "").localeCompare(b.worker?.name || "");
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Enhanced Verification Queue</CardTitle>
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
              <Award className="h-5 w-5 text-blue-600" />
              Enhanced Verification Queue
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {completedTasks.length}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Label htmlFor="sort-by" className="text-sm">
                Sort by:
              </Label>
              <Select
                value={sortBy}
                onValueChange={(value: any) => setSortBy(value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="completion_time">Completed</SelectItem>
                  <SelectItem value="worker">Worker</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {completedTasks.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl font-medium">All caught up!</p>
              <p className="text-sm">
                No tasks awaiting verification. Completed tasks will appear here
                for quality review.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedTasks.map((task) => (
                <Card
                  key={task.id}
                  className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">
                            {task.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className={
                              task.priority === "Critical"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : task.priority === "High"
                                ? "bg-orange-50 text-orange-700 border-orange-200"
                                : task.priority === "Medium"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : "bg-green-50 text-green-700 border-green-200"
                            }
                          >
                            {task.priority}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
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
                        Ready for Review
                      </Badge>
                    </div>

                    {task.worker && (
                      <div className="flex items-center gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-blue-100 text-blue-700">
                            {task.worker.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium">{task.worker.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {task.worker.position} • {task.worker.department}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-center">
                            <div className="font-bold text-green-600">
                              {task.worker.completedTasksCount}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Tasks
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="font-bold text-blue-600">
                              {task.worker.averageCompletionTime}h
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Avg
                            </div>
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
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4 text-red-500" />
                          <span>Before: {task.images.length}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4 text-green-500" />
                          <span>
                            After: {task.completionImages?.length || 0}
                          </span>
                        </div>
                        {task.completionNotes && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-4 w-4 text-blue-500" />
                            <span>Has notes</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator className="my-4" />

                    <div className="flex gap-3">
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
                        <Award className="h-4 w-4 mr-2" />
                        Quality Review
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <QualityAssessmentModal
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
