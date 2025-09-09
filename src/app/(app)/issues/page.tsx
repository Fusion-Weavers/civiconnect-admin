
'use client';
import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ListFilter, CheckCircle, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Issue, IssueStatus, IssueCategory } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const statusStyles: Record<IssueStatus, string> = {
  Reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-400',
  'In Progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-400',
  Resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-400',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-gray-400',
};

const allCategories: IssueCategory[] = ['publicWorks', 'utilities', 'parksAndRec', 'publicSafety', 'codeEnforcement', 'other'];
const allStatuses: IssueStatus[] = ['Reported', 'In Progress', 'Resolved', 'Closed'];

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<IssueStatus[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<IssueCategory[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'reports'), (snapshot) => {
      const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
      setIssues(issuesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getCategoryName = (category: any): IssueCategory => {
    if (typeof category === 'string') {
      return category;
    }
    if (typeof category === 'object' && category !== null && category.main) {
      return category.main;
    }
    return 'other';
  };

  const handleStatusFilterChange = (status: IssueStatus) => {
    setSelectedStatuses(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };
  
  const handleCategoryFilterChange = (category: IssueCategory) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const filteredIssues = issues.filter(issue => {
    const searchMatch =
      searchTerm === '' ||
      (issue.title?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.id?.toLowerCase().includes(searchTerm.toLowerCase()));

    const statusMatch = selectedStatuses.length === 0 || (issue.status && selectedStatuses.includes(issue.status));
    
    const categoryName = getCategoryName(issue.category);
    const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(categoryName);

    return searchMatch && statusMatch && categoryMatch;
  });
  
  const handleResolveIssue = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row navigation
    if (!selectedIssue) {
        toast({
            variant: "destructive",
            title: "No Issue Selected",
            description: "Please select an issue from the table to resolve.",
        });
        return;
    }
    try {
        const issueRef = doc(db, 'reports', selectedIssue.id);
        await updateDoc(issueRef, {
            status: 'Resolved',
            updatedAt: new Date().toISOString()
        });
        toast({
            title: "Issue Resolved",
            description: `Issue #${selectedIssue.id} has been marked as resolved.`,
        });
        setSelectedIssue(null);
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not resolve the issue. Please try again.",
        });
    }
  };


  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Issues</h1>
        <Button onClick={handleResolveIssue}>
          <CheckCircle className="mr-2 h-4 w-4" /> Resolve Issue
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Issues</CardTitle>
          <CardDescription>
            Search, filter, and manage all reported municipal issues. Click a row to view details or select it to perform actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search issues..." className="pl-8" onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-10 gap-1">
                  <ListFilter className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Filter</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {allStatuses.map(status => (
                  <DropdownMenuCheckboxItem key={status} checked={selectedStatuses.includes(status)} onCheckedChange={() => handleStatusFilterChange(status)}>{status}</DropdownMenuCheckboxItem>
                ))}
                 <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
                <DropdownMenuSeparator />
                 {allCategories.map(category => (
                  <DropdownMenuCheckboxItem key={category} checked={selectedCategories.includes(category)} onCheckedChange={() => handleCategoryFilterChange(category)}>{category}</DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="rounded-md border">
            {loading ? (
                <div className="space-y-4 p-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            ) : (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="hidden md:table-cell">Created</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredIssues.map((issue) => (
                    <TableRow 
                      key={issue.id} 
                      onClick={() => router.push(`/issues/${issue.id}`)} 
                      onMouseDown={(e) => {
                        if (e.button === 0) { // Primary click
                           e.preventDefault();
                           setSelectedIssue(issue);
                        }
                      }}
                      className={cn(
                        'cursor-pointer',
                        selectedIssue?.id === issue.id && 'bg-muted'
                      )}
                    >
                        <TableCell className="font-medium">
                            {issue.id}
                        </TableCell>
                        <TableCell>{issue.title}</TableCell>
                        <TableCell>
                        <Badge variant="outline" className={cn(statusStyles[issue.status])}>
                            {issue.status}
                        </Badge>
                        </TableCell>
                        <TableCell>{getCategoryName(issue.category)}</TableCell>
                        <TableCell className="hidden md:table-cell">
                        {new Date(issue.createdAt).toLocaleDateString()}
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
