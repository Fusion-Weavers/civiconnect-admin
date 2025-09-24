"use client";

import { useState } from "react";
import { Issue, IssuePriority } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Clock, Camera, User, Eye } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const priorityStyles: Record<string, string> = {
  High: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  Critical: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  Low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
};

function ReportCard({ report, onViewReport, onAssignTask }: { report: Issue; onViewReport: (id: string) => void; onAssignTask: (id: string) => void; }) {
  return (
    <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-foreground pr-4">{report.title}</h3>
          <Badge variant="outline" className={cn('text-sm font-semibold', priorityStyles[report.priority])}>
            {report.priority}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{report.description}</p>
        
        <div className="space-y-2 text-sm text-muted-foreground mb-4 border-t border-b border-gray-200 dark:border-gray-800 py-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{report.location.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}</span>
          </div>
          {report.images && report.images.length > 0 && (
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              <span>{report.images.length} photo{report.images.length > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <Button variant="outline" className="w-full" onClick={() => onViewReport(report.id)}>
            <Eye className="h-4 w-4 mr-2" /> View
          </Button>
          <Button className="w-full" onClick={() => onAssignTask(report.id)}>
            <User className="h-4 w-4 mr-2" /> Assign Task
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function NewReportsQueue({ reports, loading, onViewReport, onAssignTask }: { reports: Issue[]; loading?: boolean; onViewReport: (id: string) => void; onAssignTask: (id: string) => void; onViewLocation: (id: string) => void; }) {
  return (
    <div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-72 w-full rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map(report => (
            <ReportCard key={report.id} report={report} onViewReport={onViewReport} onAssignTask={onAssignTask} />
          ))}
        </div>
      )}
    </div>
  );
}