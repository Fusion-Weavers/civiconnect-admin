"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Star } from "lucide-react";
import { WorkerProfile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const statusStyles: Record<string, string> = {
  available: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  busy: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  offline: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

export function WorkerDirectoryTable({ workers }: { workers: WorkerProfile[], loading?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
      <Table>
        <TableHeader className="bg-gray-50 dark:bg-slate-900/50">
          <TableRow>
            <TableHead className="pl-6">Worker</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Performance</TableHead>
            <TableHead>Last Activity</TableHead>
            <TableHead className="text-right pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="bg-white dark:bg-card">
          {workers.map((worker) => (
            <TableRow key={worker.employeeId} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50">
              <TableCell className="pl-6 py-3">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${worker.name}`} />
                    <AvatarFallback>{worker.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-foreground">{worker.name}</div>
                    <div className="text-sm text-muted-foreground">{worker.position}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={cn("capitalize", statusStyles[worker.currentStatus])}>
                  {worker.currentStatus}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-500 mr-1" />
                  <span className="font-medium text-foreground">{(worker.performanceMetrics?.thisMonth.averageRating || 4.5).toFixed(1)}</span>
                  <span className="text-muted-foreground ml-2 text-xs">
                    ({worker.performanceMetrics?.thisMonth.tasksCompleted || 0} tasks)
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDistanceToNow(new Date(worker.lastActivity), { addSuffix: true })}
              </TableCell>
              <TableCell className="text-right pr-6">
                <Button variant="outline" size="sm" className="mr-2">Message</Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Profile</DropdownMenuItem>
                    <DropdownMenuItem>Assign Task</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}