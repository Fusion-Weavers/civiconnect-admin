
'use client';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Issue, IssueStatus, User } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { LiveMap } from '@/components/live-map';

const statusStyles: Record<IssueStatus, string> = {
  Reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-400',
  'In Progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-400',
  Resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-400',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-gray-400',
};

function StatCard({ title, value, icon: Icon, description, isLoading }: { title: string; value: string; icon: React.ElementType; description: string; isLoading: boolean; }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-12" />
            <Skeleton className="h-4 w-32 mt-1" />
          </>
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RecentActivity({ activity, users }: { activity: Issue, users: User[] }) {
    const getDepartmentName = (deptId: string | undefined) => {
        if (!deptId) return 'Unassigned';
        // This is a placeholder. You'd fetch department names from your DB.
        return deptId.replace('dept-', 'Department ');
    }

  return (
    <TableRow>
      <TableCell>
        <div className="font-medium">
          <Link href={`/issues/${activity.id}`} className="hover:underline">{activity.title}</Link>
        </div>
        <div className="text-sm text-muted-foreground">ID: {activity.id}</div>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className={cn(statusStyles[activity.status])}>
          {activity.status}
        </Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">{activity.updatedAt ? new Date(activity.updatedAt).toLocaleDateString() : 'N/A'}</TableCell>
      <TableCell className="hidden md:table-cell">{getDepartmentName(activity.assignedTo?.departmentId)}</TableCell>
    </TableRow>
  );
}

export default function DashboardPage() {
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listener for all issues for stats
    const allIssuesUnsubscribe = onSnapshot(collection(db, 'reports'), (snapshot) => {
      const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
      setAllIssues(issuesData);
      setLoading(false);
    });

    // Listener for recent issues for the activity table
    const recentIssuesQuery = query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(5));
    const recentIssuesUnsubscribe = onSnapshot(recentIssuesQuery, (snapshot) => {
      const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
      setRecentIssues(issuesData);
    });

    const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as User);
      setUsers(usersData);
    });

    return () => {
      allIssuesUnsubscribe();
      recentIssuesUnsubscribe();
      usersUnsubscribe();
    };
  }, []);

  const totalIssues = allIssues.length;
  const resolvedIssues = allIssues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length;
  const pendingIssues = allIssues.filter(i => i.status === 'In Progress').length;
  const newIssues = allIssues.filter(i => i.status === 'Reported').length;

  const mapIssues = allIssues.filter(issue => issue.location?.lat && issue.location?.lng);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Issues" value={totalIssues.toString()} icon={Activity} description="All time reported issues" isLoading={loading} />
        <StatCard title="Resolved" value={resolvedIssues.toString()} icon={CheckCircle2} description={totalIssues > 0 ? `${Math.round(resolvedIssues/totalIssues*100)}% resolved` : "0% resolved"} isLoading={loading} />
        <StatCard title="In Progress" value={pendingIssues.toString()} icon={Clock} description="Currently being addressed" isLoading={loading} />
        <StatCard title="New Reports" value={newIssues.toString()} icon={AlertCircle} description="Awaiting assignment" isLoading={loading} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>An overview of the latest issue updates.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            ) : (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Issue</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Last Updated</TableHead>
                    <TableHead className="hidden md:table-cell">Department</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {recentIssues.map(issue => <RecentActivity key={issue.id} activity={issue} users={users} />)}
                </TableBody>
                </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Live Issue Map</CardTitle>
            <CardDescription>Real-time locations of reported issues.</CardDescription>
          </CardHeader>
          <CardContent>
            <LiveMap issues={mapIssues} loading={loading} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
