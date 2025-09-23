"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot, getDoc, updateDoc, deleteDoc, collection, writeBatch, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getSafeTimestamp } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Building,
  Tag,
  MapPin,
  Trash2,
  XCircle,
  FolderKanban,
  FilePen,
  Loader2,
  Sparkles,
  AlertTriangle,
  Zap,
  Circle,
  AlertCircle,
  Shield,
  Flame,
  Check,
  Dot,
  X
} from "lucide-react";
import type { Issue, Department, AdminNote, IssueEvent, User as AppUser, VerifyReportOutput, IssueCategory } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Map, Marker } from "pigeon-maps";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from "@/components/ui/textarea";
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from "@/hooks/use-auth";
import { verifyReport } from "@/ai/flows/verify-report-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


function InfoPill({ icon: Icon, text, iconBg, iconColor, plainIcon = false }: { icon: React.ElementType, text: string, iconBg?: string, iconColor?: string, plainIcon?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-white/90 to-white/70 dark:from-slate-800/90 dark:to-slate-800/70 border border-gray-200/80 dark:border-gray-600/80 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow duration-200">
      {plainIcon ? (
        <Icon className={`h-4 w-4 ${iconColor ? iconColor : 'text-current'}`} />
      ) : (
        <span className={`rounded-full p-1 shadow-sm ${iconBg ? `bg-gradient-to-tr ${iconBg}` : 'bg-gradient-to-tr from-teal-400 to-blue-400'}`}>
          <Icon className={`h-3 w-3 ${iconColor ? iconColor : 'text-white'}`} />
        </span>
      )}
      <span>{text}</span>
    </div>
  );
}

function AIVerdictCard({ issue }: { issue: Issue | null }) {
  const [verdict, setVerdict] = useState<VerifyReportOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getVerdict = async () => {
    if (!issue || !issue.images || issue.images.length === 0) {
      setError("An image is required for AI analysis.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setVerdict(null);

    try {
      const result = await verifyReport({
        title: issue.title,
        description: issue.description,
        imageUrl: issue.images[0],
      });
      setVerdict(result);
    } catch (e: any) {
      console.error(e);
      setError("Failed to get AI verdict. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">AI Verdict</CardTitle>
        <CardDescription className="text-gray-500 dark:text-gray-400">Use Gemini to analyze the report for legitimacy.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && (
          <div className="flex items-center space-x-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p>Analyzing report...</p>
          </div>
        )}
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
        {verdict && (
          <Alert variant={verdict.verdict === 'Legitimate' ? 'default' : 'destructive'}>
            <Sparkles className="h-4 w-4" />
            <AlertTitle>{verdict.verdict}</AlertTitle>
            <AlertDescription>{verdict.reason}</AlertDescription>
          </Alert>
        )}
        <Button
          onClick={getVerdict}
          disabled={isLoading || !issue?.images || issue.images.length === 0}
          className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 border-0"
        >
          <Sparkles className="mr-2 h-4 w-4" />
          {verdict ? 'Re-analyze Report' : 'Get AI Verdict'}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function IssueDetailsClient({ issueId }: { issueId: string }) {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // State for dialogs
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | undefined>(undefined);
  const [internalNote, setInternalNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);


  useEffect(() => {
    if (!issueId) return;
    let isMounted = true;

    const issueUnsubscribe = onSnapshot(
      doc(db, "reports", issueId),
      (doc) => {
        if (!isMounted) return;

        if (doc.exists()) {
          const issueData = { id: doc.id, ...doc.data() } as Issue;
          setIssue(issueData);
          // Handle both string and object types for assignedTo
          const departmentId = typeof issueData.assignedTo === 'object'
            ? issueData.assignedTo?.departmentId
            : issueData.departmentId; // Fallback to legacy departmentId field
          setSelectedDepartmentId(departmentId);
        } else {
          console.error("No such issue!");
          setIssue(null);
        }
        setLoading(false);
      },
      (error) => {
        console.warn("Issue listener error:", error);
        if (isMounted) setLoading(false);
      }
    );

    // Delayed loading of departments to prevent concurrent overload
    const deptTimeout = setTimeout(() => {
      if (!isMounted) return;

      const deptsUnsubscribe = onSnapshot(
        collection(db, "departments"),
        (snapshot) => {
          if (!isMounted) return;
          const deptsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department));
          setDepartments(deptsData);
        },
        (error) => console.warn("Departments listener error:", error)
      );
    }, 500);

    return () => {
      isMounted = false;
      issueUnsubscribe();
      clearTimeout(deptTimeout);
    };
  }, [issueId]);

  const createEvent = (description: string): IssueEvent => ({
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    description: `${description} by ${currentUser?.name || 'an admin'}.`
  });

  const handleAssignDepartment = async () => {
    if (!issue || !selectedDepartmentId || !currentUser) return;
    setIsSubmitting(true);

    const issueRef = doc(db, "reports", issue.id);
    const departmentName = departments.find(d => d.id === selectedDepartmentId)?.name || 'Unknown Department';
    const event = createEvent(`Assigned to ${departmentName}`);

    try {
      await updateDoc(issueRef, {
        assignedTo: { departmentId: selectedDepartmentId }, // Use object format for new assignments
        departmentId: selectedDepartmentId, // Also update legacy field for compatibility
        status: 'In Progress',
        eventLog: arrayUnion(event)
      });
      toast({ title: "Issue Assigned", description: `Successfully assigned to ${departmentName}.` });
      setIsAssignDialogOpen(false);
    } catch (error) {
      console.error("Error assigning issue:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not assign the issue." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddNote = async () => {
    if (!issue || !internalNote.trim() || !currentUser) return;
    setIsSubmitting(true);

    const issueRef = doc(db, "reports", issue.id);
    const note: AdminNote = {
      id: uuidv4(),
      userId: currentUser.id,
      note: internalNote,
      createdAt: new Date().toISOString()
    };
    const event = createEvent(`Note added: "${internalNote}"`);

    try {
      await updateDoc(issueRef, {
        internalNotes: arrayUnion(note),
        eventLog: arrayUnion(event)
      });
      toast({ title: "Note Added", description: "Your internal note has been saved." });
      setInternalNote("");
      setIsNoteDialogOpen(false);
    } catch (error) {
      console.error("Error adding note:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not add the note." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseIssue = async () => {
    if (!issue || !currentUser) return;

    const issueRef = doc(db, "reports", issue.id);
    const event = createEvent("Marked as Resolved");

    try {
      await updateDoc(issueRef, {
        status: 'Resolved',
        updatedAt: new Date().toISOString(),
        eventLog: arrayUnion(event)
      });
      toast({ title: "Issue Resolved", description: "The issue has been marked as resolved." });
    } catch (error) {
      console.error("Error closing issue:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not close the issue." });
    }
  };

  const handleDeleteIssue = async () => {
    if (!issue) return;
    try {
      await deleteDoc(doc(db, "reports", issue.id));
      toast({ title: "Issue Deleted", description: "The issue has been permanently removed." });
      router.push('/issues');
    } catch (error) {
      console.error("Error deleting issue:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not delete the issue." });
    }
  };


  if (loading) {
    return (
      <div className="flex-1 p-3 md:p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 min-h-screen">
        <div className="max-w-full mx-auto space-y-4">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <div className="grid grid-cols-1 xl:grid-cols-4 lg:grid-cols-3 gap-4">
            <div className="xl:col-span-3 lg:col-span-2 space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl">
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-8 w-20 rounded-full" />
                    <Skeleton className="h-8 w-24 rounded-full" />
                    <Skeleton className="h-8 w-28 rounded-full" />
                  </div>
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            </div>
            <div className="xl:col-span-1 lg:col-span-1 space-y-4">
              <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl">
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent><Skeleton className="h-24 w-full" /></CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!issue) {
    return (
      <div className="flex-1 p-3 md:p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 min-h-screen">
        <div className="max-w-full mx-auto space-y-4">
          <p className="p-6 text-gray-500 dark:text-gray-400 text-center">Issue not found.</p>
        </div>
      </div>
    );
  }

  // Helper function to get department ID from assignedTo field
  const getAssignedDepartmentId = (assignedTo: any, departmentId: any) => {
    if (typeof assignedTo === 'object' && assignedTo?.departmentId) {
      return assignedTo.departmentId;
    }
    return departmentId; // Fallback to legacy departmentId field
  };

  const assignedDepartment = departments.find(d => d.id === getAssignedDepartmentId(issue.assignedTo, issue.departmentId));

  const getCategoryText = (category: any): string => {
    if (typeof category === 'string') {
      return category;
    }
    if (typeof category === 'object' && category !== null && category.main) {
      if (category.sub) {
        return `${category.main}: ${category.sub}`;
      }
      return category.main;
    }
    return 'N/A';
  }

  // Map priority to custom circular outline icons and stroke colors; no filled background to match sample
  const getPriorityIcon = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'low':
        return { icon: require('@/components/icons').CircleCheckIcon, color: 'text-green-500', bg: undefined };
      case 'medium':
        return { icon: require('@/components/icons').CircleChevronDownIcon, color: 'text-yellow-500', bg: undefined };
      case 'high':
        return { icon: require('@/components/icons').CircleChevronUpIcon, color: 'text-orange-500', bg: undefined };
      case 'emergency':
      case 'critical':
        return { icon: require('@/components/icons').CircleExclamationIcon, color: 'text-red-500', bg: undefined };
      default:
        return { icon: require('@/components/icons').CircleExclamationIcon, color: 'text-gray-500', bg: undefined };
    }
  }

  return (
    <div className="flex-1 p-3 md:p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 min-h-screen">
      <div className="max-w-full mx-auto space-y-4">
        {/* Compact Page Header */}
        <div className="space-y-1 mb-4">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">{issue.title?.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')}</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Reported on {new Date(issue.createdAt).toLocaleString()}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-4 lg:grid-cols-3">
          {/* Main Content - Optimized Layout */}
          <div className="xl:col-span-3 lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Issue Details */}
              <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <InfoPill icon={FolderKanban} text={issue.status} />
                    <InfoPill icon={Tag} text={getCategoryText(issue.category)} />
                    <InfoPill icon={Building} text={assignedDepartment?.name || 'Unassigned'} />
                    {(() => {
                      const priority = getPriorityIcon(issue.priority || 'Medium');
                      const IconComp = priority.icon as any;
                      return (
                        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-white/90 to-white/70 dark:from-slate-800/90 dark:to-slate-800/70 border border-gray-200/80 dark:border-gray-600/80 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 backdrop-blur-sm shadow-sm">
                          <IconComp className={`h-5 w-5 ${priority.color}`} />
                          <span>{`${issue.priority || 'Medium'} Priority`}</span>
                        </div>
                      );
                    })()}
                  </div>

                  <div>
                    <h4 className="font-medium mb-2 text-gray-900 dark:text-white">Description</h4>
                    <div className="bg-gray-50/50 dark:bg-slate-800/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-600/50">
                      <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{issue.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Verdict */}
              <AIVerdictCard issue={issue} />

              {/* Location */}
              <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"><MapPin className="h-4 w-4 text-teal-500" /> {issue.location?.address || 'Not specified'}</p>
                  {issue.location?.lat && issue.location?.lng && (
                    <div className="h-80 w-full rounded-lg overflow-hidden border dark:border-gray-600 mt-2">
                      <Map
                        center={[issue.location.lat, issue.location.lng]}
                        zoom={15}
                        attribution={false}
                        metaWheelZoom={false}
                      >
                        <Marker
                          anchor={[issue.location.lat, issue.location.lng]}
                          color={'hsl(var(--chart-2))'}
                          width={48}
                        />
                      </Map>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Images Section */}
              <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Images</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(issue.images && issue.images.length > 0) ? (
                      issue.images.map((img, index) => (
                        <Dialog key={index}>
                          <DialogTrigger asChild>
                            <div className="group relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600 shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] cursor-pointer">
                              <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                                <Image
                                  src={img}
                                  alt={`Issue image ${index + 1}`}
                                  width={200}
                                  height={200}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                />
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <div className="absolute bottom-1 left-1 right-1 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                Image {index + 1}
                              </div>
                            </div>
                          </DialogTrigger>
                          <DialogContent className="flex items-center justify-center bg-white dark:bg-slate-900 border-0 shadow-2xl max-w-5xl w-full min-h-[60vh] p-6">
                            <div className="flex flex-col items-center justify-center w-full space-y-4">
                              <div className="relative w-full max-w-[1100px] max-h-[70vh] aspect-video overflow-hidden rounded-xl">
                                <Image
                                  src={img}
                                  alt={`Issue image ${index + 1}`}
                                  fill
                                  className="object-contain"
                                  style={{ objectFit: 'contain' }}
                                  priority
                                />
                              </div>
                              <div className="text-gray-700 dark:text-gray-200 text-sm text-center font-normal">Image {index + 1}</div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      ))
                    ) : (
                      <div className="col-span-full text-center p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-700 rounded-lg border border-gray-200 dark:border-gray-600 shadow-inner">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-normal">No images provided</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Compact Sidebar */}
          <div className="xl:col-span-1 lg:col-span-1 space-y-4">
            {/* Admin Actions */}
            <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Assign Dialog */}
                <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-sm py-2" disabled={!!assignedDepartment}>
                      <FolderKanban className="mr-2 h-3 w-3" /> {assignedDepartment ? 'Assigned' : 'Assign'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <DialogHeader>
                      <DialogTitle className="text-gray-900 dark:text-white">Assign Issue</DialogTitle>
                      <DialogDescription className="text-gray-600 dark:text-gray-300">
                        Select a department to assign this issue to. This will also update the status to "In Progress".
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Select onValueChange={setSelectedDepartmentId} defaultValue={selectedDepartmentId}>
                        <SelectTrigger className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600">
                          <SelectValue placeholder="Select a department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map(dept => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter>
                      <DialogClose asChild><Button type="button" variant="outline" className="border-gray-300 dark:border-slate-600">Cancel</Button></DialogClose>
                      <Button onClick={handleAssignDepartment} disabled={isSubmitting || !selectedDepartmentId} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Assign &amp; Update Status
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Add Note Dialog */}
                <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full bg-white dark:bg-slate-800 border-teal-300 dark:border-teal-500 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-900/30 hover:border-teal-400 dark:hover:border-teal-400 shadow-md hover:shadow-lg transition-all duration-200 text-sm py-2 disabled:opacity-50 disabled:cursor-not-allowed" disabled={issue.status === 'Resolved'}>
                      <FilePen className="mr-2 h-3 w-3" /> Add Note
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <DialogHeader>
                      <DialogTitle className="text-gray-900 dark:text-white">Add Internal Note</DialogTitle>
                      <DialogDescription className="text-gray-600 dark:text-gray-300">This note will only be visible to admin and department users.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Textarea
                        placeholder="Type your note here..."
                        value={internalNote}
                        onChange={(e) => setInternalNote(e.target.value)}
                        rows={4}
                        className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
                      />
                    </div>
                    <DialogFooter>
                      <DialogClose asChild><Button type="button" variant="outline" className="border-gray-300 dark:border-slate-600">Cancel</Button></DialogClose>
                      <Button onClick={handleAddNote} disabled={isSubmitting || !internalNote.trim()} className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Note
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full bg-white dark:bg-slate-800 border-orange-300 dark:border-orange-500 text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/30 hover:border-orange-400 dark:hover:border-orange-400 shadow-md hover:shadow-lg transition-all duration-200 text-sm py-2">
                      <XCircle className="mr-2 h-3 w-3" /> Close Issue
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-gray-900 dark:text-white">Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription className="text-gray-600 dark:text-gray-300">This will mark the issue as "Resolved". This is intended for completed work. You can reopen it later if needed.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-gray-300 dark:border-slate-600">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleCloseIssue} className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">Yes, Close Issue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200 text-sm py-2">
                      <Trash2 className="mr-2 h-3 w-3" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-gray-900 dark:text-white">Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription className="text-gray-600 dark:text-gray-300">This action cannot be undone. This will permanently delete the issue from the database.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-gray-300 dark:border-slate-600">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteIssue} className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                        Yes, delete it
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            {/* Compact Events Timeline */}
            <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                {(issue.eventLog ?? []).length > 0 ? (
                  <div className="relative max-h-64 overflow-y-auto scrollbar-hide pr-2">
                    {/* Timeline line - only show if more than 1 event */}
                    {(issue.eventLog ?? []).length > 1 && (
                      <div
                        className="absolute left-[11px] w-0.5 bg-gradient-to-b from-teal-400 to-blue-400"
                        style={{
                          top: '15px',
                          height: `${((issue.eventLog ?? []).length - 1) * 72 + 12}px`
                        }}
                      ></div>
                    )}

                    <div className="space-y-3">
                      {(issue.eventLog ?? [])
                        .slice()
                        .sort((a, b) => getSafeTimestamp(b.timestamp) - getSafeTimestamp(a.timestamp))
                        .map((ev, index) => {
                          return (
                            <div key={ev.id} className="relative flex gap-4 group">
                              {/* Timeline dot */}
                              <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-md flex-shrink-0">
                                <Clock className="h-3 w-3" />
                              </div>

                              {/* Event content */}
                              <div className="flex-1 min-w-0">
                                <div className="bg-white/50 dark:bg-slate-800/50 rounded-lg p-3 border border-gray-200/50 dark:border-gray-600/50 backdrop-blur-sm shadow-sm">
                                  <p className="text-xs font-normal text-gray-900 dark:text-white leading-relaxed">{ev.description}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {new Date(ev.timestamp).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                    <p className="text-xs text-gray-500 dark:text-gray-400">No events recorded</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Internal Notes - Compact */}
            <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.01] hover:shadow-2xl duration-200 rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-gray-900 dark:text-white">Internal Notes</CardTitle>
              </CardHeader>
              <CardContent>
                {(issue.internalNotes ?? []).length > 0 ? (
                  <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-hide">
                    {(issue.internalNotes ?? [])
                      .slice()
                      .sort((a, b) => getSafeTimestamp(b.createdAt) - getSafeTimestamp(a.createdAt))
                      .map((note) => (
                        <div key={note.id} className="bg-gradient-to-r from-blue-50/50 to-teal-50/50 dark:from-slate-800/50 dark:to-slate-700/50 rounded-lg p-3 border border-blue-200/30 dark:border-slate-600/30 backdrop-blur-sm">
                          <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed mb-2">{note.note}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <div className="h-1 w-1 rounded-full bg-gray-400"></div>
                            <span>{new Date(note.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <FilePen className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">No internal notes yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
