"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from '@/lib/utils';
import type { Issue } from "@/lib/types";
import { formatDistanceToNow } from 'date-fns';

const statusStyles: Record<string, string> = {
  Reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Assigned: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  'In Progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  High: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  Critical: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export function PriorityIssuesAlert({ issues, loading }: { issues: Issue[], loading?: boolean }) {
  return (
    <Card className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90 shadow-2xl rounded-2xl overflow-hidden">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Priority Issues</CardTitle>
        <CardDescription className="text-gray-500 dark:text-gray-400">Highest priority issues needing attention.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader className="bg-gradient-to-r from-white via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
              <TableRow className="border-b border-gray-200 dark:border-gray-800">
                <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left pl-8">Issue</TableHead>
                <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-center">Priority</TableHead>
                <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left">Reported</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? [...Array(3)].map((_, i) => (
                <TableRow key={i}><TableCell colSpan={3} className="p-4"><Skeleton className="h-10 w-full"/></TableCell></TableRow>
              )) : issues.map((issue) => (
                <TableRow key={issue.id} className="hover:bg-teal-50/40 dark:hover:bg-slate-800/40 border-b border-gray-100 dark:border-gray-800">
                  <TableCell className="py-4 px-6 align-middle pl-8">
                    <div className="font-semibold text-gray-900 dark:text-white text-base">{issue.title}</div>
                    <div className="text-xs text-muted-foreground">{issue.location.address}</div>
                  </TableCell>
                  <TableCell className="py-4 px-6 align-middle text-center">
                    <Badge variant="outline" className={cn('text-sm font-semibold border-2', statusStyles[issue.priority])}>
                      {issue.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 px-6 align-middle text-left text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}