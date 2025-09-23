"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MapPin,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  Phone,
  Mail,
  Calendar,
  Edit,
  MessageSquare,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { User, District, WorkerProfile, Issue } from "@/lib/types";

interface OfficerWithDetails extends User {
  district: District;
  managedWorkers: WorkerProfile[];
  recentIssues: Issue[];
  performanceMetrics: {
    totalIssues: number;
    completedIssues: number;
    activeIssues: number;
    completionRate: number;
    averageResolutionTime: number;
    performanceTrend: "up" | "down" | "stable";
    monthlyStats: {
      month: string;
      completed: number;
      assigned: number;
    }[];
  };
}

interface OfficerProfileModalProps {
  officer: OfficerWithDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditOfficer?: (officerId: string) => void;
  onMessageOfficer?: (officerId: string) => void;
  loading?: boolean;
}

export function OfficerProfileModal({
  officer,
  open,
  onOpenChange,
  onEditOfficer,
  onMessageOfficer,
  loading = false,
}: OfficerProfileModalProps) {
  if (!officer) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-600";
    if (rate >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatResolutionTime = (hours: number) => {
    if (hours < 24) {
      return `${Math.round(hours)} hours`;
    }
    const days = Math.round(hours / 24);
    return `${days} ${days === 1 ? "day" : "days"}`;
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const getWorkerStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "busy":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "offline":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getIssueStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
      case "Verified":
      case "Closed":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "In Progress":
      case "Assigned":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "Reported":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>District Officer Profile</DialogTitle>
          <DialogDescription>
            Detailed information and performance metrics for {officer.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Officer Header */}
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={officer.avatarUrl} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xl">
                {getInitials(officer.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-2xl font-bold">{officer.name}</h3>
                <p className="text-muted-foreground">District Officer</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{officer.email}</span>
                </div>
                {officer.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{officer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{officer.district.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined {formatDate(officer.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEditOfficer?.(officer.id)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onMessageOfficer?.(officer.id)}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* Performance Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">
                      {officer.managedWorkers.length}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Managed Workers
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">
                      {officer.performanceMetrics.completedIssues}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Completed Issues
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-2xl font-bold">
                      {officer.performanceMetrics.activeIssues}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Active Issues
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold">
                      {formatResolutionTime(
                        officer.performanceMetrics.averageResolutionTime
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Avg. Resolution
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Tabs */}
          <Tabs defaultValue="performance" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="workers">Workers</TabsTrigger>
              <TabsTrigger value="issues">Recent Issues</TabsTrigger>
            </TabsList>

            <TabsContent value="performance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance Metrics
                    {getTrendIcon(officer.performanceMetrics.performanceTrend)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">
                          Completion Rate
                        </span>
                        <span
                          className={cn(
                            "text-sm font-bold",
                            getCompletionRateColor(
                              officer.performanceMetrics.completionRate
                            )
                          )}
                        >
                          {officer.performanceMetrics.completionRate.toFixed(1)}
                          %
                        </span>
                      </div>
                      <Progress
                        value={officer.performanceMetrics.completionRate}
                        className="h-2"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">
                          District Efficiency
                        </span>
                        <span className="text-sm font-bold text-blue-600">
                          {officer.district.completionRate.toFixed(1)}%
                        </span>
                      </div>
                      <Progress
                        value={officer.district.completionRate}
                        className="h-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {officer.performanceMetrics.totalIssues}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Total Issues
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {officer.performanceMetrics.completedIssues}
                      </p>
                      <p className="text-sm text-muted-foreground">Completed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-yellow-600">
                        {officer.performanceMetrics.activeIssues}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        In Progress
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {officer.managedWorkers.length}
                      </p>
                      <p className="text-sm text-muted-foreground">Workers</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="workers" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>
                    Managed Workers ({officer.managedWorkers.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Worker</TableHead>
                          <TableHead>Department</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Active Tasks</TableHead>
                          <TableHead>Completed</TableHead>
                          <TableHead>Last Activity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {officer.managedWorkers.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="text-center py-8 text-muted-foreground"
                            >
                              No workers assigned to this district
                            </TableCell>
                          </TableRow>
                        ) : (
                          officer.managedWorkers.map((worker) => (
                            <TableRow key={worker.employeeId}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">
                                    {worker.name}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {worker.employeeId}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>{worker.department}</TableCell>
                              <TableCell>
                                <Badge
                                  className={getWorkerStatusColor(
                                    worker.currentStatus
                                  )}
                                >
                                  {worker.currentStatus}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center">
                                {worker.activeTasksCount}
                              </TableCell>
                              <TableCell className="text-center">
                                {worker.completedTasksCount}
                              </TableCell>
                              <TableCell>
                                {formatDate(worker.lastActivity)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="issues" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Issues</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Issue</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Priority</TableHead>
                          <TableHead>Assigned To</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {officer.recentIssues.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="text-center py-8 text-muted-foreground"
                            >
                              No recent issues found
                            </TableCell>
                          </TableRow>
                        ) : (
                          officer.recentIssues.slice(0, 10).map((issue) => (
                            <TableRow key={issue.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">
                                    {issue.title}
                                  </div>
                                  <div className="text-sm text-muted-foreground truncate max-w-xs">
                                    {issue.description}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  {typeof issue.category === "string"
                                    ? issue.category
                                    : issue.category.main}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={getIssueStatusColor(issue.status)}
                                >
                                  {issue.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    issue.priority === "High" ||
                                    issue.priority === "Critical"
                                      ? "destructive"
                                      : "secondary"
                                  }
                                >
                                  {issue.priority}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {issue.assignedTo ? (
                                  <span className="text-sm">
                                    {issue.assignedTo}
                                  </span>
                                ) : (
                                  <span className="text-sm text-muted-foreground">
                                    Unassigned
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>
                                {formatDate(issue.createdAt)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
