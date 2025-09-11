"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot, getDoc, updateDoc, deleteDoc, collection, writeBatch, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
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
  Sparkles
} from "lucide-react";
import type { Issue, Department, AdminNote, IssueEvent, User as AppUser, VerifyReportOutput, IssueCategory } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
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


function InfoPill({ icon: Icon, text }: { icon: React.ElementType, text: string }) {
    return (
        <div className="flex items-center gap-2 rounded-full bg-white/60 dark:bg-slate-800/60 border border-gray-200 dark:border-gray-600 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-200 backdrop-blur-sm">
            <Icon className="h-4 w-4" />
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
      <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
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
            className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white font-semibold"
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

    const issueUnsubscribe = onSnapshot(doc(db, "reports", issueId), (doc) => {
      if (doc.exists()) {
        const issueData = { id: doc.id, ...doc.data() } as Issue;
        setIssue(issueData);
        setSelectedDepartmentId(issueData.assignedTo?.departmentId);
      } else {
        console.error("No such issue!");
        setIssue(null);
      }
      setLoading(false);
    });

    const deptsUnsubscribe = onSnapshot(collection(db, "departments"), (snapshot) => {
        const deptsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department));
        setDepartments(deptsData);
    });

    return () => {
      issueUnsubscribe();
      deptsUnsubscribe();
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
        'assignedTo.departmentId': selectedDepartmentId,
        'status': 'In Progress',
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
        toast({ title: "Note Added", description: "Your internal note has been saved."});
        setInternalNote("");
        setIsNoteDialogOpen(false);
    } catch(error) {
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
    } catch(error) {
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
       <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
           <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl">
                <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
                <CardContent className="space-y-6">
                    <Skeleton className="h-6 w-full" />
                     <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-8 w-24 rounded-full" />
                        <Skeleton className="h-8 w-32 rounded-full" />
                        <Skeleton className="h-8 w-40 rounded-full" />
                     </div>
                    <Skeleton className="h-48 w-full" />
                </CardContent>
           </Card>
       </div>
    )
  }

  if (!issue) {
    return (
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
        <p className="p-6 text-gray-500 dark:text-gray-400 text-center">Issue not found.</p>
      </div>
    );
  }

  const assignedDepartment = departments.find(d => d.id === issue.assignedTo?.departmentId);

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

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Issue Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">{issue.title}</CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">Reported on {new Date(issue.createdAt).toLocaleString()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex flex-wrap gap-2">
                  <InfoPill icon={FolderKanban} text={issue.status} />
                  <InfoPill icon={Tag} text={getCategoryText(issue.category)} />
                  <InfoPill icon={Building} text={assignedDepartment?.name || 'Unassigned'} />
               </div>
               <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Description</h3>
                    <p className="text-gray-700 dark:text-gray-200">{issue.description}</p>
               </div>
               <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Location</h3>
                    <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"><MapPin className="h-4 w-4" /> {issue.location?.address || 'Not specified'}</p>
               </div>
                <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {(issue.images && issue.images.length > 0) ? (
                            issue.images.map((img, index) => (
                                <Image
                                    key={index}
                                    src={img}
                                    alt={`Issue image ${index + 1}`}
                                    width={200}
                                    height={150}
                                    className="rounded-lg object-cover border border-gray-200 dark:border-gray-600"
                                />
                            ))
                        ) : (
                             <div className="col-span-full text-center p-8 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-gray-500 dark:text-gray-400">No images provided.</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
          </Card>

          {/* Internal Notes */}
          <Card className="backdrop-blur-sm bg-white/70 dark:bg-slate-800/70 border border-white/20 dark:border-slate-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Internal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {(issue.internalNotes ?? []).length > 0 ? (
                (issue.internalNotes ?? [])
                  .slice()
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((note) => (
                    <div key={note.id} className="mb-4 border-b border-gray-200 dark:border-gray-600 pb-2">
                      <p className="text-sm text-gray-800 dark:text-gray-200">{note.note}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 pt-1">
                        Added on {new Date(note.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No internal notes yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Admin Actions + Events */}
        <div className="space-y-6">
          <AIVerdictCard issue={issue} />
          <Card className="backdrop-blur-sm bg-white/70 dark:bg-slate-800/70 border border-white/20 dark:border-slate-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Admin Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
               {/* Assign Dialog */}
               <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0">
                            <FolderKanban className="mr-2 h-4 w-4" /> Assign Department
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
                            <Button onClick={handleAssignDepartment} disabled={isSubmitting || !selectedDepartmentId} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0">
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Assign &amp; Update Status
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Add Note Dialog */}
                <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
                    <DialogTrigger asChild>
                         <Button variant="outline" className="w-full border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700">
                            <FilePen className="mr-2 h-4 w-4" /> Add Internal Note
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
                            <Button onClick={handleAddNote} disabled={isSubmitting || !internalNote.trim()} className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white border-0">
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Note
                            </Button>
                         </DialogFooter>
                    </DialogContent>
                </Dialog>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700">
                        <XCircle className="mr-2 h-4 w-4" /> Close Issue
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-gray-900 dark:text-white">Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600 dark:text-gray-300">This will mark the issue as "Resolved". This is intended for completed work. You can reopen it later if needed.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="border-gray-300 dark:border-slate-600">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleCloseIssue} className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0">Yes, Close Issue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
              <AlertDialog>
                 <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-0">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Issue
                    </Button>
                 </AlertDialogTrigger>
                 <AlertDialogContent className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-gray-900 dark:text-white">Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600 dark:text-gray-300">This action cannot be undone. This will permanently delete the issue from the database.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="border-gray-300 dark:border-slate-600">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteIssue} className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white border-0">
                            Yes, delete it
                        </AlertDialogAction>
                    </AlertDialogFooter>
                 </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/70 dark:bg-slate-800/70 border border-white/20 dark:border-slate-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(issue.eventLog ?? []).length > 0 ? (
                (issue.eventLog ?? [])
                  .slice()
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((ev) => (
                    <div key={ev.id} className="flex gap-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{ev.description}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(ev.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No events recorded</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
