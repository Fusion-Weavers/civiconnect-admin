
'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const allCategories: IssueCategory[] = ['publicWorks', 'utilities', 'parksAndRec', 'publicSafety', 'codeEnforcement', 'other'];

const chartConfig = {
  issues: {
    label: 'Issues',
  },
  publicWorks: {
    label: 'PW',
    color: 'hsl(var(--chart-1))',
  },
  utilities: {
    label: 'UT',
    color: 'hsl(var(--chart-2))',
  },
  parksAndRec: {
    label: 'PR',
    color: 'hsl(var(--chart-3))',
  },
  publicSafety: {
    label: 'PS',
    color: 'hsl(var(--chart-4))',
  },
  codeEnforcement: {
    label: 'CE',
    color: 'hsl(var(--chart-5))',
  },
  other: {
    label: 'OT',
    color: 'hsl(var(--muted))',
  }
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
  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-80 w-full" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-80 w-full" />
                </CardContent>
            </Card>
        </div>
      ) : (
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Issues by Category</CardTitle>
            <CardDescription>Distribution of reported issues across different categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <ResponsiveContainer>
                <BarChart data={categoryChartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="key" tickFormatter={(value) => chartConfig[value as keyof typeof chartConfig]?.label || value} />
                  <YAxis allowDecimals={false} />
                  <Tooltip
                    content={<ChartTooltipContent formatter={(value, name, props) => {
                        const { payload } = props;
                        return (
                          <div>
                            <div className="font-medium">{payload.name}</div>
                            <div className="text-muted-foreground">{`${value} issues`}</div>
                          </div>
                        );
                      }}
                      labelFormatter={() => ''}
                    />}
                    cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
                  />
                  <Bar dataKey="issues" radius={[4, 4, 0, 0]}>
                    {categoryChartData.map((entry) => (
                        <Cell key={`cell-${entry.key}`} fill={chartConfig[entry.key as keyof typeof chartConfig]?.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Issue Status Overview</CardTitle>
            <CardDescription>Current status of all reported issues.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-80 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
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
