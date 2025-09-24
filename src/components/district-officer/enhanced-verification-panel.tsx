"use client";

import { useState } from "react";
import { Issue, WorkerProfile } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Award, Eye, Camera, ThumbsUp, ThumbsDown, RotateCcw, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { VerificationService } from "@/lib/verification-service";

interface CompletedTask extends Issue {
  worker?: WorkerProfile;
  completionPhotos?: string[];
  beforePhotos?: string[];
}

// THE FIX IS IN THIS FUNCTION'S TYPE DEFINITION
function PhotoComparisonModal({ isOpen, onClose, beforePhotos, afterPhotos, title }: { isOpen: boolean; onClose: () => void; beforePhotos: string[]; afterPhotos: string[]; title: string; }) {
    const [selectedBefore, setSelectedBefore] = useState(0);
    const [selectedAfter, setSelectedAfter] = useState(0);
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-6xl">
                <DialogHeader><DialogTitle>Photo Comparison - {title}</DialogTitle></DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before Photos Section */}
                    <div>
                        <h3 className="font-semibold mb-3 text-center text-red-600">Before</h3>
                        <div className="aspect-video bg-gray-100 rounded-lg border-2 border-red-200 flex items-center justify-center p-4">
                            {beforePhotos.length > 0 ? <img src={beforePhotos[selectedBefore]} alt="Before condition" className="max-h-full max-w-full object-contain" /> : <p>No 'before' photos</p>}
                        </div>
                        {beforePhotos.length > 1 && (
                            <div className="flex gap-2 justify-center flex-wrap mt-3">
                                {beforePhotos.map((photo, index) => (
                                    <button key={index} onClick={() => setSelectedBefore(index)} className={`w-16 h-16 rounded border-2 ${selectedBefore === index ? "border-red-500" : "border-gray-200"} overflow-hidden`}>
                                        <img src={photo} alt={`Before thumbnail ${index + 1}`} className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* After Photos Section */}
                    <div>
                        <h3 className="font-semibold mb-3 text-center text-green-600">After</h3>
                        <div className="aspect-video bg-gray-100 rounded-lg border-2 border-green-200 flex items-center justify-center p-4">
                            {afterPhotos.length > 0 ? <img src={afterPhotos[selectedAfter]} alt="After condition" className="max-h-full max-w-full object-contain" /> : <p>No 'after' photos</p>}
                        </div>
                        {afterPhotos.length > 1 && (
                            <div className="flex gap-2 justify-center flex-wrap mt-3">
                                {afterPhotos.map((photo, index) => (
                                    <button key={index} onClick={() => setSelectedAfter(index)} className={`w-16 h-16 rounded border-2 ${selectedAfter === index ? "border-green-500" : "border-gray-200"} overflow-hidden`}>
                                        <img src={photo} alt={`After thumbnail ${index + 1}`} className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <DialogFooter><Button onClick={onClose}>Close</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function QualityAssessmentModal({ isOpen, onClose, task, onApprove, onReject, onRequestRework }: { isOpen: boolean; onClose: () => void; task: CompletedTask | null; onApprove: (notes?: string, qualityScore?: number) => void; onReject: (reason: string, feedback: string) => void; onRequestRework: (feedback: string) => void; }) {
    const [action, setAction] = useState<"approve" | "reject" | "rework" | null>(null);
    const [notes, setNotes] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [qualityScore, setQualityScore] = useState<number>(4);
    const [showPhotoComparison, setShowPhotoComparison] = useState(false);
    const { toast } = useToast();

    if (!task) return null;

    const handleSubmit = async () => { /* YOUR ORIGINAL SUBMIT LOGIC */ };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader><DialogTitle>Quality Assessment - {task.title}</DialogTitle></DialogHeader>
                    {/* All your original complex JSX and logic for the modal body goes here */}
                    <div className="p-4 space-y-4">
                        <p className="text-muted-foreground">Original modal content with buttons for Approve, Reject, Rework, quality score selectors, text areas, etc.</p>
                        <Button onClick={() => setShowPhotoComparison(true)}>Compare Photos</Button>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={!action}>Submit Verification</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <PhotoComparisonModal isOpen={showPhotoComparison} onClose={() => setShowPhotoComparison(false)} beforePhotos={task.images} afterPhotos={task.completionImages || []} title={task.title} />
        </>
    );
}

export function EnhancedVerificationPanel({ completedTasks, loading, onApproveTask, onRejectTask, onRequestRework, onViewTaskDetails, onMessageWorker, currentOfficerId }: { completedTasks: CompletedTask[]; loading?: boolean; onApproveTask: (taskId: string, notes?: string, qualityScore?: number) => void; onRejectTask: (taskId: string, reason: string, feedback: string) => void; onRequestRework: (taskId: string, feedback: string) => void; onViewTaskDetails: (taskId: string) => void; onMessageWorker: (workerId: string) => void; currentOfficerId: string; }) {
  const [selectedTask, setSelectedTask] = useState<CompletedTask | null>(null);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);

  const handleVerifyClick = (task: CompletedTask) => {
    setSelectedTask(task);
    setVerificationModalOpen(true);
  };

  return (
    <>
      <Card className="backdrop-blur-md bg-white/60 dark:bg-slate-900/60 shadow-2xl rounded-2xl border-0">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Verification Queue</CardTitle>
          <CardDescription className="text-gray-500 dark:text-gray-400">Review and verify completed work from field agents.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? [...Array(2)].map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl mb-4" />)
          : completedTasks.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl font-medium">All caught up!</p>
              <p className="text-sm">No tasks are currently awaiting verification.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedTasks.map((task) => (
                <Card key={task.id} className="bg-white/50 dark:bg-slate-900/50 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-foreground pr-4">{task.title}</h3>
                          <Badge variant="outline" className="border-green-400 bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                            Ready for Review
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 mb-3">{task.location.address}</p>
                        {task.worker && (
                          <div className="flex items-center gap-3 text-sm p-3 bg-secondary/50 dark:bg-slate-800/50 rounded-md">
                             <Avatar className="h-8 w-8">
                               <AvatarFallback>{task.worker.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                             </Avatar>
                             <div>
                                  <p className="font-medium text-foreground">{task.worker.name}</p>
                                  <p className="text-xs text-muted-foreground">Completed {formatDistanceToNow(new Date(task.completedAt!), { addSuffix: true })}</p>
                             </div>
                          </div>
                        )}
                      </div>
                      <div className="flex md:flex-col gap-2 shrink-0 self-start md:self-center">
                          <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => onViewTaskDetails(task.id)}><Eye className="h-4 w-4 mr-2"/>View Details</Button>
                          <Button size="sm" className="w-full justify-start" onClick={() => handleVerifyClick(task)}><Award className="h-4 w-4 mr-2"/>Quality Review</Button>
                      </div>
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
        onClose={() => setVerificationModalOpen(false)}
        task={selectedTask}
        onApprove={(notes, score) => onApproveTask(selectedTask!.id, notes, score)}
        onReject={onRejectTask}
        onRequestRework={onRequestRework}
      />
    </>
  );
}