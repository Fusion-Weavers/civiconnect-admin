"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle,
  AlertCircle,
  Clock,
  UserCheck,
  MapPin,
  Camera,
  Activity,
} from "lucide-react";

interface ActivityItem {
  id: string;
  type:
    | "issue_reported"
    | "task_assigned"
    | "task_completed"
    | "task_verified"
    | "worker_status_change";
  title: string;
  description: string;
  timestamp: Date;
  issueId?: string;
  workerId?: string;
  workerName?: string;
  workerAvatar?: string;
  priority?: "Low" | "Medium" | "High" | "Critical";
  location?: string;
}

interface RecentActivityFeedProps {
  activities: ActivityItem[];
  loading?: boolean;
  maxItems?: number;
}

export function RecentActivityFeed({
  activities,
  loading = false,
  maxItems = 10,
}: RecentActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "issue_reported":
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case "task_assigned":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "task_completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "task_verified":
        return <Camera className="h-4 w-4 text-purple-500" />;
      case "worker_status_change":
        return <UserCheck className="h-4 w-4 text-gray-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "Critical":
        return "destructive";
      case "High":
        return "destructive";
      case "Medium":
        return "default";
      case "Low":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const displayedActivities = activities.slice(0, maxItems);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              Live Activity Feed
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start space-x-3 animate-pulse">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <span className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            Live Activity Feed
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {displayedActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No recent activity</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-3 pb-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {activity.title}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {activity.description}
                        </p>

                        {/* Additional details */}
                        <div className="flex items-center space-x-3 mt-2">
                          {activity.workerName && (
                            <div className="flex items-center space-x-1">
                              <Avatar className="h-4 w-4">
                                <AvatarImage src={activity.workerAvatar} />
                                <AvatarFallback className="text-xs">
                                  {activity.workerName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-gray-500">
                                {activity.workerName}
                              </span>
                            </div>
                          )}

                          {activity.location && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500 truncate max-w-[120px]">
                                {activity.location}
                              </span>
                            </div>
                          )}

                          {activity.priority && (
                            <Badge
                              variant={
                                getPriorityColor(activity.priority) as any
                              }
                              className="text-xs"
                            >
                              {activity.priority}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex-shrink-0 ml-2">
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(activity.timestamp, {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {activities.length > maxItems && (
          <div className="mt-4 text-center">
            <button className="text-sm text-blue-600 hover:text-blue-800">
              View all {activities.length} activities
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
