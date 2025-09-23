'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartConfig } from '@/components/ui/chart';
import type { Issue, IssueCategory } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const allCategories: IssueCategory[] = ['publicWorks', 'utilities', 'parksAndRec', 'publicSafety', 'codeEnforcement', 'other'];

const chartConfig = {
  issues: {
    label: 'Issues',
    color: '#6B7280',
  },
  publicWorks: {
    label: 'Public Works',
    color: '#3B82F6',
  },
  utilities: {
    label: 'Utilities',
    color: '#10B981',
  },
  parksAndRec: {
    label: 'Parks & Recreation',
    color: '#F59E0B',
  },
  publicSafety: {
    label: 'Public Safety',
    color: '#EF4444',
  },
  codeEnforcement: {
    label: 'Code Enforcement',
    color: '#8B5CF6',
  },
  other: {
    label: 'Other',
    color: '#EC4899',
  },
} satisfies ChartConfig;

export default function AnalyticsPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onSnapshot(
      collection(db, 'reports'),
      (snapshot) => {
        if (!isMounted) return; // Prevent state updates if component unmounted

        const issuesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue));
        setIssues(issuesData);
        setLoading(false);
      },
      (error) => {
        console.warn("Analytics listener error:", error);
        if (isMounted) {
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const statusGroupMap: Record<string, 'Resolved' | 'Pending' | 'Rejected'> = {
    resolved: 'Resolved',
    'in progress': 'Pending',
    reported: 'Pending',
    closed: 'Rejected',
    rejected: 'Rejected',
  };

  const getCategoryName = (category: any): IssueCategory => {
    if (typeof category === 'string') {
      return category;
    }
    if (typeof category === 'object' && category !== null && category.main) {
      return category.main;
    }
    return 'other';
  };

  const issuesByCategory = allCategories.reduce((acc, category) => {
    acc[category] = 0;
    return acc;
  }, {} as Record<IssueCategory, number>);

  const categoryFullNameMap: Record<string, string> = {
    publicWorks: "Public Works",
    utilities: "Utilities",
    parksAndRec: "Parks & Rec",
    publicSafety: "Public Safety",
    codeEnforcement: "Code Enforcement",
    other: "Other"
  };

  issues.forEach(issue => {
    const categoryName = getCategoryName(issue.category);
    if (issuesByCategory.hasOwnProperty(categoryName)) {
      issuesByCategory[categoryName]++;
    }
  });

  const categoryChartData = Object.entries(issuesByCategory).map(([name, value]) => ({
    name: categoryFullNameMap[name] || name,
    issues: value,
    key: name,
    fill: `var(--color-${name.replace(/\s/g, '')})`
  }));

  // Pie chart for grouped status (Resolved, Pending, Rejected)
  const groupedStatusCounts = issues.reduce(
    (acc, issue) => {
      const group = statusGroupMap[issue.status?.toLowerCase()] || 'Pending';
      acc[group] = (acc[group] || 0) + 1;
      return acc;
    },
    { Resolved: 0, Pending: 0, Rejected: 0 }
  );

  const groupedStatusChartData = Object.entries(groupedStatusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const groupedStatusColors: Record<string, string> = {
    Resolved: '#10B981',
    Pending: '#3B82F6',
    Rejected: '#EF4444',
  };

  // --- MOCK DATA FOR RESOLUTION TIME ANALYSIS ---
  const timeBucketCounts = [
    { name: '≤1 day', count: 14 },
    { name: '2-3 days', count: 9 },
    { name: '4-7 days', count: 6 },
    { name: '>7 days', count: 3 },
  ];

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Analytics</h1>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200">
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-80 w-full rounded-lg" />
            </CardContent>
          </Card>
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200">
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-80 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {/* Issues by Category */}
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Issues by Category</CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">Distribution of reported issues across different categories.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-80 w-full">
                <BarChart
                  data={categoryChartData}
                  width={569}
                  height={320}
                  margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis
                    dataKey="key"
                    tickFormatter={(value) => chartConfig[value as keyof typeof chartConfig]?.label || value}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-3">
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                              {chartConfig[label as keyof typeof chartConfig]?.label || label}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Issues: <span className="font-semibold">{payload[0].value}</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={false}
                  />
                  <Bar dataKey="issues" radius={[12, 12, 0, 0]} fill="url(#barGradient)">
                    {categoryChartData.map((entry) => (
                      <Cell key={`cell-${entry.key}`} fill={chartConfig[entry.key as keyof typeof chartConfig]?.color || '#cccccc'} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Pie Chart for Resolved, Pending, Rejected */}
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Task Status Overview</CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">Resolved, Pending, and Rejected tasks.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-80 w-full">
                <PieChart width={455} height={256}>
                  <Pie
                    data={groupedStatusChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={2}
                  >
                    {groupedStatusChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={groupedStatusColors[entry.name] || '#cccccc'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Time Analysis Bar Chart (Mock Data) */}
          <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Resolution Time Analysis</CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">How quickly problems are resolved after being reported.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-80 w-full">
                <BarChart
                  data={timeBucketCounts}
                  width={569}
                  height={320}
                  margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3B82F6" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}