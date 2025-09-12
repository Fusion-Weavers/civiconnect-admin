'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartConfig } from '@/components/ui/chart';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const allCategories: IssueCategory[] = ['publicWorks', 'utilities', 'parksAndRec', 'publicSafety', 'codeEnforcement', 'other'];

const chartConfig = {
  issues: {
    label: 'Issues',
    color: '#6B7280',
  },
  publicWorks: {
    label: 'Public Works',
    color: '#3B82F6', // Blue
  },
  utilities: {
    label: 'Utilities',
    color: '#10B981', // Emerald
  },
  parksAndRec: {
    label: 'Parks & Recreation',
    color: '#F59E0B', // Amber
  },
  publicSafety: {
    label: 'Public Safety',
    color: '#EF4444', // Red
  },
  codeEnforcement: {
    label: 'Code Enforcement',
    color: '#8B5CF6', // Violet
  },
  other: {
    label: 'Other',
    color: '#EC4899', // Pink
  },
} satisfies ChartConfig;


export default function AnalyticsPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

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

  const issuesByCategory = allCategories.reduce((acc, category) => {
    acc[category] = 0; // Initialize all categories with 0
    return acc;
  }, {} as Record<IssueCategory, number>);

  const categoryFullNameMap: Record<string, string> = {
    publicWorks: "Public Works",
    utilities: "Utilities",
    parksAndRec: "Parks & Rec",
    publicSafety: "Public Safety",
    codeEnforcement: "Code Enforcement",
    other: "Other"
  }

  issues.forEach(issue => {
    const categoryName = getCategoryName(issue.category);
    if (issuesByCategory.hasOwnProperty(categoryName)) {
      issuesByCategory[categoryName]++;
    }
  });

  const categoryChartData = Object.entries(issuesByCategory).map(([name, value]) => ({ name: categoryFullNameMap[name] || name, issues: value, key: name, fill: `var(--color-${name.replace(/\s/g, '')})` }));

  const issuesByStatus = issues.reduce((acc, issue) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {} as Record<IssueStatus, number>);

  const statusChartData = Object.entries(issuesByStatus).map(([name, value]) => ({ name, value }));
  
  // Define specific colors for each status
  const statusColors: Record<string, string> = {
    'resolved': '#10B981', // Green - for Resolved
    'reported': '#3B82F6', // Blue - for Reported  
    'closed': '#EF4444',   // Red - for Closed
    'in progress': '#F59E0B'   // Orange - for in progress/other status
  };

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
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Issues by Category</CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400">Distribution of reported issues across different categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <ResponsiveContainer>
                <BarChart data={categoryChartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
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
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-200 dark:border-gray-700 shadow-xl hover:shadow-2xl transition-shadow duration-200 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">Issue Status Overview</CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400">Current status of all reported issues.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-80 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <defs>
                    <linearGradient id="pieGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="hsl(var(--chart-1))" />
                      <stop offset="100%" stopColor="hsl(var(--chart-2))" />
                    </linearGradient>
                  </defs>
                  <Pie
                    data={statusChartData}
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
                    {statusChartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={statusColors[entry.name.toLowerCase()] || statusColors['in progress']} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-3">
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                              {payload[0].name}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Count: <span className="font-semibold">{payload[0].value}</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    wrapperStyle={{
                      paddingTop: '20px'
                    }}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  );
}
