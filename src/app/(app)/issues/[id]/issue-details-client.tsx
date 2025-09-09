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
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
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
      <Card>
        <CardHeader>
          <CardTitle>AI Verdict</CardTitle>
          <CardDescription>Use Gemini to analyze the report for legitimacy.</CardDescription>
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
          <Button onClick={getVerdict} disabled={isLoading || !issue?.images || issue.images.length === 0} className="w-full">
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
       <div className="container mx-auto py-6">
           <Card>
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
    return <p className="p-6 text-muted-foreground">Issue not found.</p>;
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
    <div className="container mx-auto py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Issue Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{issue.title}</CardTitle>
              <CardDescription>Reported on {new Date(issue.createdAt).toLocaleString()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex flex-wrap gap-2">
                  <InfoPill icon={FolderKanban} text={issue.status} />
                  <InfoPill icon={Tag} text={getCategoryText(issue.category)} />
                  <InfoPill icon={Building} text={assignedDepartment?.name || 'Unassigned'} />
               </div>
               <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p>{issue.description}</p>
               </div>
               <div>
                    <h3 className="font-semibold mb-2">Location</h3>
                    <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /> {issue.location?.address || 'Not specified'}</p>
               </div>
                <div>
                    <h3 className="font-semibold mb-2">Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {(issue.images && issue.images.length > 0) ? (
                            issue.images.map((img, index) => (
                                <Image
                                    key={index}
                                    src={img}
                                    alt={`Issue image ${index + 1}`}
                                    width={200}
                                    height={150}
                                    className="rounded-lg object-cover"
                                />
                            ))
                        ) : (
                             <div className="col-span-full text-center p-8 bg-muted rounded-lg">
                                <p className="text-muted-foreground">No images provided.</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
          </Card>

          {/* Internal Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Internal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {(issue.internalNotes ?? []).length > 0 ? (
                (issue.internalNotes ?? [])
                  .slice()
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((note) => (
                    <div key={note.id} className="mb-4 border-b pb-2">
                      <p className="text-sm">{note.note}</p>
                      <p className="text-xs text-muted-foreground pt-1">
                        Added on {new Date(note.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-muted-foreground">No internal notes yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Admin Actions + Events */}
        <div className="space-y-6">
          <AIVerdictCard issue={issue} />
          <Card>
            <CardHeader>
              <CardTitle>Admin Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
               {/* Assign Dialog */}
               <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full">
                            <FolderKanban className="mr-2 h-4 w-4" /> Assign Department
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Assign Issue</DialogTitle>
                        <DialogDescription>
                            Select a department to assign this issue to. This will also update the status to "In Progress".
                        </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                            <Select onValueChange={setSelectedDepartmentId} defaultValue={selectedDepartmentId}>
                                <SelectTrigger>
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
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button onClick={handleAssignDepartment} disabled={isSubmitting || !selectedDepartmentId}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Assign &amp; Update Status
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Add Note Dialog */}
                <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
                    <DialogTrigger asChild>
                         <Button variant="outline" className="w-full">
                            <FilePen className="mr-2 h-4 w-4" /> Add Internal Note
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                         <DialogHeader>
                            <DialogTitle>Add Internal Note</DialogTitle>
                            <DialogDescription>This note will only be visible to admin and department users.</DialogDescription>
                         </DialogHeader>
                         <div className="py-4">
                            <Textarea
                                placeholder="Type your note here..."
                                value={internalNote}
                                onChange={(e) => setInternalNote(e.target.value)}
                                rows={4}
                            />
                         </div>
                         <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button onClick={handleAddNote} disabled={isSubmitting || !internalNote.trim()}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Note
                            </Button>
                         </DialogFooter>
                    </DialogContent>
                </Dialog>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                        <XCircle className="mr-2 h-4 w-4" /> Close Issue
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>This will mark the issue as "Resolved". This is intended for completed work. You can reopen it later if needed.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleCloseIssue}>Yes, Close Issue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
              <AlertDialog>
                 <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Issue
                    </Button>
                 </AlertDialogTrigger>
                 <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone. This will permanently delete the issue from the database.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteIssue} className="bg-destructive hover:bg-destructive/90">
                            Yes, delete it
                        </AlertDialogAction>
                    </AlertDialogFooter>
                 </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(issue.eventLog ?? []).length > 0 ? (
                (issue.eventLog ?? [])
                  .slice()
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((ev) => (
                    <div key={ev.id} className="flex gap-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{ev.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(ev.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-muted-foreground">No events recorded</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
