"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Eye,
  Edit,
  Plus,
  Users,
  MapPin,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { User, District } from "@/lib/types";

interface OfficerWithMetrics extends User {
  district: District;
  managedWorkersCount: number;
  activeIssues: number;
  completedIssues: number;
  completionRate: number;
  averageResolutionTime: number; // in hours
  lastActivity: Date;
  performanceTrend: "up" | "down" | "stable";
}

interface OfficersListViewProps {
  officers: OfficerWithMetrics[];
  loading?: boolean;
  onViewOfficer?: (officerId: string) => void;
  onEditOfficer?: (officerId: string) => void;
  onAddOfficer?: () => void;
}

export function OfficersListView({
  officers,
  loading = false,
  onViewOfficer,
  onEditOfficer,
  onAddOfficer,
}: OfficersListViewProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>District Officers</CardTitle>
            <Skeleton className="h-9 w-32" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-600 bg-green-50 dark:bg-green-900/20";
    if (rate >= 60) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20";
    return "text-red-600 bg-red-50 dark:bg-red-900/20";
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
      return `${Math.round(hours)}h`;
    }
    const days = Math.round(hours / 24);
    return `${days}d`;
  };

  const formatLastActivity = (date: Date) => {
    const now = new Date();
    const diffInHours =
      Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${Math.round(diffInHours)}h ago`;
    } else {
      const days = Math.round(diffInHours / 24);
      return `${days}d ago`;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              District Officers
              <Badge variant="outline" className="ml-2">
                {officers.length} Officers
              </Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Manage district officers and their performance
            </p>
          </div>
          <Button onClick={onAddOfficer} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Officer
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Officer</TableHead>
                <TableHead>District</TableHead>
                <TableHead className="text-center">Workers</TableHead>
                <TableHead className="text-center">Issues</TableHead>
                <TableHead className="text-center">Completion Rate</TableHead>
                <TableHead className="text-center">Avg. Resolution</TableHead>
                <TableHead className="text-center">Last Activity</TableHead>
                <TableHead className="text-center">Performance</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {officers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-muted-foreground/50" />
                      <p>No district officers found</p>
                      <Button
                        variant="outline"
                        onClick={onAddOfficer}
                        className="mt-2"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Officer
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                officers.map((officer) => (
                  <TableRow key={officer.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={officer.avatarUrl} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {getInitials(officer.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{officer.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {officer.email}
                          </div>
                          {officer.phone && (
                            <div className="text-xs text-muted-foreground">
                              {officer.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">
                            {officer.district.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ID: {officer.district.id}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">
                          {officer.managedWorkersCount}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="font-semibold">
                          {officer.completedIssues + officer.activeIssues}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {officer.activeIssues} active
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-semibold",
                          getCompletionRateColor(officer.completionRate)
                        )}
                      >
                        {officer.completionRate.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {formatResolutionTime(officer.averageResolutionTime)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="text-sm">
                        {formatLastActivity(officer.lastActivity)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getTrendIcon(officer.performanceTrend)}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewOfficer?.(officer.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View officer details</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditOfficer?.(officer.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit officer</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
