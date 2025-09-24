"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, Users, UserCheck, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StateOverviewData {
  totalDistricts: number;
  totalOfficers: number;
  totalWorkers: number;
  activeIssues: number;
}

interface StateOverviewCardsProps {
  data: StateOverviewData | null;
  loading?: boolean;
}

export function StateOverviewCards({
  data,
  loading = false,
}: StateOverviewCardsProps) {
  if (loading) {
    return (
      <>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </>
    );
  }

  const cards = [
    {
      title: "Total Districts",
      value: data?.totalDistricts ?? 0,
      icon: Building,
      description: "Active districts in state",
    },
    {
      title: "District Officers",
      value: data?.totalOfficers ?? 0,
      icon: UserCheck,
      description: "Officers managing districts",
    },
    {
      title: "Total Workers",
      value: data?.totalWorkers ?? 0,
      icon: Users,
      description: "Field workers across state",
    },
    {
      title: "Active Issues",
      value: data?.activeIssues ?? 0,
      icon: AlertTriangle,
      description: "Issues requiring attention",
    },
  ];

  return (
    <>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border border-gray-200 dark:border-gray-700 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100 drop-shadow-sm">{card.title}</CardTitle>
              <span className="rounded-full bg-gradient-to-tr from-teal-400 to-blue-400 p-2 shadow-md">
                <Icon className="h-5 w-5 text-white" />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-gray-900 dark:text-white drop-shadow-md">{card.value.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
