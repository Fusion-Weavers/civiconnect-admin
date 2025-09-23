'use client';
import React, { useEffect, useState, useCallback } from "react";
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
import type { Department } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { LiveMap } from '@/components/live-map';
import { SeedStateAdminsButton } from '@/components/SeedStateAdminsButton';
import { useAuth } from '@/hooks/use-auth';

const statusStyles: Record<IssueStatus, string> = {
  Reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-400',
  Assigned: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-400',
  'In Progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-400',
  Completed: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-400',
  Verified: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-400',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-gray-400',
  Resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-400',
};

function StatCard({ title, value, icon: Icon, description, isLoading }: { title: string; value: string; icon: React.ElementType; description: string; isLoading: boolean; }) {
  return (
    <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100 drop-shadow-sm">{title}</CardTitle>
        <span className="rounded-full bg-gradient-to-tr from-teal-400 to-blue-400 p-2 shadow-md">
          <Icon className="h-5 w-5 text-white" />
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-12" />
            <Skeleton className="h-4 w-32 mt-1" />
          </>
        ) : (
          <>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white drop-shadow-md">{value}</div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RecentActivity({ activity, users, departments }: { activity: Issue, users: User[], departments: Department[] }) {
  const getDepartmentName = (deptId: string | undefined) => {
    if (!deptId) return 'Unassigned';
    const dept = departments.find((d) => d.id === deptId);
    return dept ? dept.name : 'Unknown';
  };

  return (
    <TableRow className="transition-colors hover:bg-teal-50/40 dark:hover:bg-slate-800/40 border-b border-gray-100 dark:border-gray-800">
      <TableCell className="py-4 px-6 align-middle pl-8">
        <div className="flex flex-col gap-1">
          <div className="font-semibold text-gray-900 dark:text-white text-base leading-tight">
            <Link href={`/issues/${activity.id}`} className="hover:underline hover:text-teal-700 dark:hover:text-teal-300 transition-colors duration-150">{activity.title}</Link>
          </div>
          <div className="text-xs text-muted-foreground">ID: {activity.id}</div>
        </div>
      </TableCell>
      <TableCell className="py-4 px-6 align-middle">
        <div className="flex justify-center">
          <Badge
            variant="outline"
            className={cn(
              'inline-flex items-center justify-center rounded-full px-4 py-3 text-sm font-semibold border-2 min-w-[110px] whitespace-nowrap',
              statusStyles[activity.status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-gray-400'
            )}
          >
            {activity.status}
          </Badge>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell py-4 px-9 align-middle text-left">
        <div className="text-gray-700 dark:text-gray-200 text-sm font-medium">
          {activity.updatedAt ? new Date(activity.updatedAt).toLocaleDateString() : 'N/A'}
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell py-4 px-6 align-middle text-left">
        <div className="text-gray-700 dark:text-gray-200 text-sm font-medium">
          {getDepartmentName(activity.departmentId)}
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function DashboardPage() {
  const { user, role } = useAuth();
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Optimized data loading with reduced Firebase listeners
  const loadData = useCallback(() => {
    if (!user) return;

    let activeListeners = 0;

    // Priority 1: Issues data (most important)
    const allIssuesUnsubscribe = onSnapshot(
      collection(db, 'reports'),
      (snapshot) => {
        const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
        setAllIssues(issuesData);
        activeListeners--;
        if (activeListeners === 0) setLoading(false);
      },
      (error) => {
        console.warn("Issues listener error:", error);
        activeListeners--;
        if (activeListeners === 0) setLoading(false);
      }
    );
    activeListeners++;

    // Priority 2: Recent issues (limited query)
    const recentIssuesQuery = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc'),
      limit(10) // Reduced from default
    );
    const recentIssuesUnsubscribe = onSnapshot(
      recentIssuesQuery,
      (snapshot) => {
        const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
        setRecentIssues(issuesData);
        activeListeners--;
        if (activeListeners === 0) setLoading(false);
      },
      (error) => {
        console.warn("Recent issues listener error:", error);
        activeListeners--;
        if (activeListeners === 0) setLoading(false);
      }
    );
    activeListeners++;

    // Delayed loading for non-critical data
    const userTimeout = setTimeout(() => {
      const usersUnsubscribe = onSnapshot(
        collection(db, 'users'),
        (snapshot) => {
          const usersData = snapshot.docs.map(doc => doc.data() as User);
          setUsers(usersData);
        },
        (error) => console.warn("Users listener error:", error)
      );
    }, 500);

    const deptTimeout = setTimeout(() => {
      const departmentsUnsubscribe = onSnapshot(
        collection(db, 'departments'),
        (snapshot) => {
          const departmentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department));
          setDepartments(departmentsData);
        },
        (error) => console.warn("Departments listener error:", error)
      );
    }, 1000);

    return () => {
      allIssuesUnsubscribe();
      recentIssuesUnsubscribe();
      clearTimeout(userTimeout);
      clearTimeout(deptTimeout);
    };
  }, [user]);

  useEffect(() => {
    const cleanup = loadData();
    return cleanup;
  }, [loadData]);

  const totalIssues = allIssues.length;
  const resolvedIssues = allIssues.filter(i => i.status === 'Verified' || i.status === 'Closed' || i.status === 'Resolved').length;
  const pendingIssues = allIssues.filter(i => i.status === 'In Progress').length;
  const newIssues = allIssues.filter(i => i.status === 'Reported').length;

  const mapIssues = allIssues.filter(issue => issue.location?.lat && issue.location?.lng);

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white drop-shadow-lg">Dashboard</h1>
        {/* Add seeding button for admin users */}
        {(role === 'state_admin' || user?.email === 'admin@civiconnect.gov.in') && (
          <SeedStateAdminsButton />
        )}
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Issues" value={totalIssues.toString()} icon={Activity} description="All time reported issues" isLoading={loading} />
        <StatCard title="Resolved" value={resolvedIssues.toString()} icon={CheckCircle2} description={totalIssues > 0 ? `${Math.round(resolvedIssues / totalIssues * 100)}% resolved` : "0% resolved"} isLoading={loading} />
        <StatCard title="In Progress" value={pendingIssues.toString()} icon={Clock} description="Currently being addressed" isLoading={loading} />
        <StatCard title="New Reports" value={newIssues.toString()} icon={AlertCircle} description="Awaiting assignment" isLoading={loading} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Recent Activity</CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400">An overview of the latest issue updates.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-4 p-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader className="bg-gradient-to-r from-white via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                    <TableRow className="border-b border-gray-200 dark:border-gray-700">
                      <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left pl-8">Issue</TableHead>
                      <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-center">Status</TableHead>
                      <TableHead className="hidden md:table-cell text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left">Last Updated</TableHead>
                      <TableHead className="hidden md:table-cell text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left">Department</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentIssues.map((issue, idx) => (
                      <React.Fragment key={issue.id}>
                        <RecentActivity activity={issue} users={users} departments={departments} />
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200  rounded-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Live Issue Map</CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400">Real-time locations of reported issues.</CardDescription>
          </CardHeader>
          <CardContent>
            <LiveMap issues={mapIssues} loading={loading} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
