'use client';
import React, { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
import { Checkbox } from '@/components/ui/checkbox';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CircleCheckIcon, CircleChevronDownIcon, CircleChevronUpIcon, CircleExclamationIcon } from '@/components/icons';

// Use the same priority-to-icon mapping as in issue-details-client
const getPriorityIcon = (priority: any) => {
  const p = (priority ?? 'Medium').toString().toLowerCase();
  switch (p) {
    case 'low':
      return { Icon: CircleCheckIcon, color: 'text-green-500', label: 'Low' };
    case 'medium':
      return { Icon: CircleChevronDownIcon, color: 'text-yellow-500', label: 'Medium' };
    case 'high':
      return { Icon: CircleChevronUpIcon, color: 'text-orange-500', label: 'High' };
    case 'emergency':
    case 'critical':
      return { Icon: CircleExclamationIcon, color: 'text-red-500', label: 'Critical' };
    default:
      return { Icon: CircleExclamationIcon, color: 'text-gray-500', label: p.charAt(0).toUpperCase() + p.slice(1) };
  }
};

const statusStyles: Record<IssueStatus, string> = {
  Reported: 'bg-blue-50 text-blue-800 border-2 dark:bg-blue-900/30 dark:text-blue-300 border-blue-400 py-3 px-6 text-sm font-medium',
  Assigned: 'bg-purple-50 text-purple-800 border-2 dark:bg-purple-900/30 dark:text-purple-300 border-purple-400 py-3 px-6 text-sm font-medium',
  'In Progress': 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-2 border-yellow-400 py-3 px-6 text-sm font-medium',
  Completed: 'bg-orange-50 text-orange-800 border-2 dark:bg-orange-900/30 dark:text-orange-300 border-orange-400 py-3 px-6 text-sm font-medium',
  Verified: 'bg-green-50 text-green-800 border-2 dark:bg-green-900/30 dark:text-green-300 border-green-400 py-3 px-6 text-sm font-medium',
  Resolved: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-2 border-emerald-400 py-3 px-6 text-sm font-medium',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-2 border-gray-400 py-2 px-6 text-sm font-medium',
};

const allCategories: IssueCategory[] = ['PublicWorks', 'Utilities', 'ParksAndRec', 'PublicSafety', 'CodeEnforcement', 'Other'];
const allStatuses: IssueStatus[] = ['Reported', 'Assigned', 'In Progress', 'Completed', 'Verified', 'Resolved', 'Closed'];

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<IssueStatus[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<IssueCategory[]>([]);
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>([]);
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

  const getCategoryName = (category: any): string => {
    let categoryString = '';
    if (typeof category === 'string') {
      categoryString = category;
    } else if (typeof category === 'object' && category !== null && category.main) {
      categoryString = category.main;
    }

    if (!categoryString) return 'Other';

    // Normalize the string for reliable mapping
    const normalizedCategory = categoryString.replace(/\s+/g, '');

    const categoryMappings: Record<string, string> = {
      'PublicWorks': 'Public Works',
      'ParksAndRec': 'Parks and Recreation',
      'PublicSafety': 'Public Safety',
      'CodeEnforcement': 'Code Enforcement',
      'Utilities': 'Utilities',
      'Other': 'Other'
    };

    if (categoryMappings[normalizedCategory]) {
      return categoryMappings[normalizedCategory];
    }

    // Fallback for unmapped categories
    return categoryString.replace(/([A-Z])/g, ' $1').replace(/^./, (str: string) => str.toUpperCase()).trim();
  };

  const handleStatusFilterChange = (status: IssueStatus) => {
    setSelectedStatuses(prev =>
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const handleCategoryFilterChange = (category: IssueCategory) => {
    const displayName = getCategoryName(category);
    setSelectedCategories(prev =>
      prev.includes(displayName) ? prev.filter(c => c !== displayName) : [...prev, displayName]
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
  }).sort((a, b) => {
    // Sort by creation time - most recent first
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA;
  });

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setSelectedIssueIds(prev =>
      checked ? [...prev, id] : prev.filter(selectedId => selectedId !== id)
    );
  };

  const handleResolveIssue = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIssueIds.length === 0) {
      toast({
        variant: "destructive",
        title: "No Issues Selected",
        description: "Please select one or more issues to resolve.",
      });
      return;
    }
    try {
      await Promise.all(selectedIssueIds.map(async (id) => {
        const issueRef = doc(db, 'reports', id);
        await updateDoc(issueRef, {
          status: 'Resolved',
          updatedAt: new Date().toISOString(),
        });
      }));
      toast({
        title: "Issues Resolved",
        description: `${selectedIssueIds.length} issue(s) have been marked as resolved.`,
      });
      setSelectedIssueIds([]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not resolve the selected issues. Please try again.",
      });
    }
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
        <CardHeader className="py-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Manage Issues</CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400 mt-2">
                Search, filter, and manage all reported municipal issues. Click a row to view details or select it to perform actions.
              </CardDescription>
            </div>
            <Button
              onClick={handleResolveIssue}
              className="bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <CheckCircle className="mr-2 h-4 w-4" /> Mark As Resolved
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search issues..."
                className="h-14 pl-12 pr-6 bg-white/50 dark:bg-slate-800/50 border-gray-200 dark:border-gray-600 focus:border-teal-400 dark:focus:border-teal-400 rounded-xl text-xl font-medium shadow-sm"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 gap-3 px-8 bg-white/50 dark:bg-slate-800/50 border-gray-200 dark:border-gray-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-xl text-xl font-medium min-w-[140px] shadow-sm"
                >
                  <ListFilter className="h-6 w-6" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Filter</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-gray-200/60 dark:border-gray-700/60 shadow-xl rounded-xl p-2">
                <DropdownMenuLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 px-3 py-2">Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700 my-2" />
                {allStatuses.map(status => (
                  <DropdownMenuCheckboxItem
                    key={status}
                    checked={selectedStatuses.includes(status)}
                    onCheckedChange={() => handleStatusFilterChange(status)}
                    className="px-3 py-2 text-base font-medium rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/20 focus:bg-teal-50 dark:focus:bg-teal-900/20 transition-colors"
                  >
                    {status}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 px-3 py-2 mt-2">Filter by Category</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700 my-2" />
                {allCategories.map(category => (
                  <DropdownMenuCheckboxItem
                    key={category}
                    checked={selectedCategories.includes(getCategoryName(category))}
                    onCheckedChange={() => handleCategoryFilterChange(category)}
                    className="px-3 py-2 text-base font-medium rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/20 focus:bg-teal-50 dark:focus:bg-teal-900/20 transition-colors"
                  >
                    {getCategoryName(category)}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="rounded-2xl border border-gray-200/60 dark:border-gray-700/60 overflow-hidden bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-xl ring-1 ring-black/5 dark:ring-white/10">
            {loading ? (
              <div className="space-y-4 p-8">
                <Skeleton className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
                <Skeleton className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
                <Skeleton className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
                <Skeleton className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
              </div>
            ) : (
              <TooltipProvider>
                <Table>
                  <TableHeader className="bg-gradient-to-r from-white via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 sticky top-0 z-10">
                    <TableRow className="border-b-2 border-gray-200 dark:border-gray-700">
                      <TableHead className="w-12 py-5 px-4 text-center h-16">
                        <Checkbox
                          checked={filteredIssues.length > 0 && selectedIssueIds.length === filteredIssues.length}
                          onCheckedChange={checked => {
                            if (checked) {
                              setSelectedIssueIds(filteredIssues.map(issue => issue.id));
                            } else {
                              setSelectedIssueIds([]);
                            }
                          }}
                          aria-label="Select all issues"
                        />
                      </TableHead>
                      <TableHead className="w-16 py-5 px-2 text-center h-16 text-base font-bold text-gray-800 dark:text-gray-100 uppercase tracking-wider">Priority</TableHead>
                      <TableHead className="text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-24 text-center uppercase tracking-wider h-16">ID</TableHead>
                      <TableHead className="text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-48 text-center uppercase tracking-wider h-16">Title</TableHead>
                      <TableHead className="text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-60 text-center uppercase tracking-wider h-16">Location</TableHead>
                      <TableHead className="text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-36 text-center uppercase tracking-wider h-16">Status</TableHead>
                      <TableHead className="text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-44 text-center uppercase tracking-wider h-16">Category</TableHead>
                      <TableHead className="hidden md:table-cell text-base font-bold text-gray-800 dark:text-gray-100 py-5 px-6 w-28 text-center uppercase tracking-wider h-16">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIssues.map((issue) => (
                      <TableRow
                        key={issue.id}
                        onClick={() => router.push(`/issues/${issue.id}`)}
                        className={cn(
                          'cursor-pointer transition-all duration-200 hover:bg-gradient-to-r hover:from-teal-50/60 hover:to-blue-50/60 dark:hover:from-teal-900/20 dark:hover:to-blue-900/20 border-b-2 border-gray-200 dark:border-gray-700 group',
                          selectedIssueIds.includes(issue.id) && 'bg-gradient-to-r from-teal-100/70 to-blue-100/70 dark:from-teal-900/30 dark:to-blue-900/30'
                        )}
                      >
                        <TableCell className="w-12 py-4 px-4 text-center h-14" onClick={e => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedIssueIds.includes(issue.id)}
                            onCheckedChange={checked => handleCheckboxChange(issue.id, !!checked)}
                            aria-label={`Select issue ${issue.id}`}
                            className="transition-transform group-hover:scale-110"
                          />
                        </TableCell>
                        <TableCell className="w-16 py-4 px-2 text-center h-14" onClick={e => e.stopPropagation()}>
                          {(() => {
                            const { Icon, color, label } = getPriorityIcon(issue.priority);
                            return (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span aria-label={`Priority: ${label}`} className="inline-flex items-center justify-center">
                                    <Icon className={cn('h-8 w-8', color)} />
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Priority: {label}
                                </TooltipContent>
                              </Tooltip>
                            );
                          })()}
                        </TableCell>
                        <TableCell className="font-semibold py-4 px-6 text-gray-900 dark:text-gray-100 w-24 text-center text-base h-14">
                          {issue.id}
                        </TableCell>
                        <TableCell className="py-4 px-6 text-gray-900 dark:text-gray-100 font-medium text-base w-48 text-center h-14">{issue.title}</TableCell>
                        <TableCell className="py-4 px-6 text-gray-700 dark:text-gray-300 text-base w-60 text-center h-14">
                          <div className="truncate max-w-xs mx-auto" title={issue.location?.address || 'No location'}>
                            {issue.location?.address || 'No location'}
                          </div>
                        </TableCell>
                        <TableCell className="py-4 px-6 w-36 text-center h-14">
                          <Badge variant="outline" className={cn('inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold border-2 min-w-[90px] transition-all duration-200 hover:scale-105 shadow-sm', statusStyles[issue.status])}>
                            {issue.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-gray-700 dark:text-gray-300 w-44 text-base font-medium text-center h-14">{getCategoryName(issue.category)}</TableCell>
                        <TableCell className="hidden md:table-cell py-4 px-6 text-gray-600 dark:text-gray-400 w-28 text-center text-base font-medium h-14">
                          {new Date(issue.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TooltipProvider>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
