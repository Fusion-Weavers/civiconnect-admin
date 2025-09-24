"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { WorkerDirectoryTable } from "@/components/district-officer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MessageSquare, Users, CheckCircle, Clock, MinusCircle, LucideIcon } from "lucide-react";
import { WorkerProfile } from "@/lib/types";
import { DistrictDataService } from "@/lib/district-data-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ title, value, icon: Icon, description, isLoading }: { title: string; value: string; icon: LucideIcon; description: string; isLoading: boolean; }) {
  return (
    <Card className="backdrop-blur-md bg-white/70 dark:bg-slate-900/70 shadow-xl transition-transform hover:scale-[1.03] hover:shadow-2xl duration-200 rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100 drop-shadow-sm">{title}</CardTitle>
        <span className="rounded-full bg-gradient-to-tr from-teal-400 to-blue-400 p-2 shadow-md">
          <Icon className="h-5 w-5 text-white" />
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <> <Skeleton className="h-8 w-12" /> <Skeleton className="h-4 w-32 mt-1" /> </>
        ) : (
          <>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white drop-shadow-md">{value}</div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function WorkersPage() {
  const { user } = useAuth();
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<WorkerProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const loadWorkers = async () => {
        if(!user?.districtId) return;
        setPageLoading(true);
        try {
            const workerData = await DistrictDataService.getDistrictWorkers(user.districtId);
            setWorkers(workerData);
        } catch(e) { console.error(e); }
        finally { setPageLoading(false); }
    };
    if(user?.districtId) loadWorkers();
  }, [user]);

  useEffect(() => {
    let filtered = workers;
    if (searchTerm) {
        filtered = filtered.filter(w => w.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (statusFilter !== "all") {
        filtered = filtered.filter(w => w.currentStatus === statusFilter);
    }
    setFilteredWorkers(filtered);
  }, [workers, searchTerm, statusFilter]);
  
  const availableCount = workers.filter(w => w.currentStatus === "available").length;
  const busyCount = workers.filter(w => w.currentStatus === "busy").length;
  const offlineCount = workers.filter(w => w.currentStatus === "offline").length;

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white drop-shadow-lg">Worker Management</h1>
          <p className="text-muted-foreground mt-2">Manage your district's workers, track performance, and communicate.</p>
        </div>
        <Button> <MessageSquare className="h-4 w-4 mr-2" /> Broadcast Message </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Workers" value={workers.length.toString()} icon={Users} description="In your district" isLoading={pageLoading} />
          <StatCard title="Available" value={availableCount.toString()} icon={CheckCircle} description="Ready for tasks" isLoading={pageLoading} />
          <StatCard title="Busy" value={busyCount.toString()} icon={Clock} description="On active tasks" isLoading={pageLoading} />
          <StatCard title="Offline" value={offlineCount.toString()} icon={MinusCircle} description="Not on duty" isLoading={pageLoading} />
      </div>

      <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 shadow-2xl rounded-2xl border-0">
        <CardContent className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input placeholder="Search workers by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Filter by status" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="busy">Busy</SelectItem>
                        <SelectItem value="offline">Offline</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <WorkerDirectoryTable workers={filteredWorkers} loading={pageLoading} />
        </CardContent>
      </Card>
    </div>
  );
}