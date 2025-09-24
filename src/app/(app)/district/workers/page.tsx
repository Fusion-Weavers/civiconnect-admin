"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  WorkerDirectoryTable,
  WorkerProfileModal,
  WorkerCommunicationModal,
} from "@/components/district-officer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, Users, MessageSquare } from "lucide-react";
import { WorkerProfile, Issue } from "@/lib/types";
import { DistrictDataService } from "@/lib/district-data-service";

// Extended WorkerProfile with additional fields for the UI
type ExtendedWorkerProfile = WorkerProfile & {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
    estimatedCompletion?: Date;
  };
  taskHistory?: Issue[];
  performanceMetrics?: {
    thisMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
    lastMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
  };
};

export default function WorkersPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [workers, setWorkers] = useState<ExtendedWorkerProfile[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<ExtendedWorkerProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [selectedWorker, setSelectedWorker] = useState<string | null>(null);
  const [communicationWorker, setCommunicationWorker] = useState<string | null>(
    null
  );
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!user || role !== "district_officer")) {
      router.push("/login");
    }
  }, [user, role, loading, router]);

  useEffect(() => {
    // Load workers data from Firebase
    const loadWorkersData = async () => {
      if (!user?.districtId) return;

      setPageLoading(true);
      try {
        const firebaseWorkers = await DistrictDataService.getDistrictWorkers(user.districtId);

        // Enhance workers with additional data
        const enhancedWorkers = await Promise.all(
          firebaseWorkers.map(async (worker) => {
            try {
              const [currentTask, taskHistory, performanceMetrics] = await Promise.all([
                DistrictDataService.getWorkerCurrentTask(worker.employeeId),
                DistrictDataService.getWorkerTaskHistory(worker.employeeId, 10),
                DistrictDataService.getWorkerPerformanceMetrics(worker.employeeId)
              ]);

              const enhancedWorker: ExtendedWorkerProfile = {
                ...worker,
                taskHistory,
                performanceMetrics,
                currentTask: currentTask ? {
                  id: currentTask.id,
                  title: currentTask.title,
                  location: currentTask.location.address,
                  priority: currentTask.priority as "Low" | "Medium" | "High" | "Critical",
                  assignedAt: currentTask.assignedAt || new Date(),
                  estimatedCompletion: new Date(Date.now() + 4 * 60 * 60 * 1000) // Default 4 hours
                } : undefined
              };

              return enhancedWorker;
            } catch (error) {
              console.error(`Error enhancing worker ${worker.employeeId}:`, error);
              return worker as ExtendedWorkerProfile;
            }
          })
        );

        setWorkers(enhancedWorkers);
      } catch (error) {
        console.error("Error loading workers data:", error);
        toast({
          title: "Error",
          description: "Failed to load workers data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setPageLoading(false);
      }
    };

    if (user && role === "district_officer" && user.districtId) {
      loadWorkersData();
    }
  }, [user, role, toast]);

  // Set up real-time subscription for worker updates
  useEffect(() => {
    if (!user?.districtId) return;

    const unsubscribe = DistrictDataService.subscribeToWorkers(
      user.districtId,
      (updatedWorkers) => {
        // Update existing workers with new data, keeping enhanced data
        setWorkers((prevWorkers) =>
          prevWorkers.map((prevWorker) => {
            const updated = updatedWorkers.find((w) => w.employeeId === prevWorker.employeeId);
            if (updated) {
              return {
                ...prevWorker,
                ...updated,
                // Keep enhanced data if it exists
                taskHistory: prevWorker.taskHistory,
                performanceMetrics: prevWorker.performanceMetrics,
                currentTask: prevWorker.currentTask,
              };
            }
            return prevWorker;
          })
        );
      }
    );

    return () => unsubscribe();
  }, [user?.districtId]);

  // Filter workers based on search and filters
  useEffect(() => {
    let filtered = workers;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (worker: ExtendedWorkerProfile) =>
          worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (worker: ExtendedWorkerProfile) => worker.currentStatus === statusFilter
      );
    }

    // Department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter(
        (worker: ExtendedWorkerProfile) => worker.department === departmentFilter
      );
    }

    setFilteredWorkers(filtered);
  }, [workers, searchTerm, statusFilter, departmentFilter]);

  const handleViewWorkerProfile = (workerId: string) => {
    setSelectedWorker(workerId);
  };

  const handleMessageWorker = (workerId: string) => {
    setCommunicationWorker(workerId);
  };

  const handleAssignTask = (workerId: string) => {
    const worker = workers.find((w: ExtendedWorkerProfile) => w.employeeId === workerId);
    toast({
      title: "Assign Task",
      description: `Opening task assignment interface for ${worker?.name}`,
    });
    // In a real app, this would navigate to task assignment page
    router.push(`/district/issues/assign?workerId=${workerId}`);
  };

  const handleUpdateWorkerStatus = async (
    workerId: string,
    status: WorkerProfile["currentStatus"]
  ) => {
    try {
      const success = await DistrictDataService.updateWorkerStatus(workerId, status);

      if (success) {
        setWorkers((prev: ExtendedWorkerProfile[]) =>
          prev.map((worker: ExtendedWorkerProfile) =>
            worker.employeeId === workerId
              ? { ...worker, currentStatus: status, lastActivity: new Date() }
              : worker
          )
        );

        const worker = workers.find((w: ExtendedWorkerProfile) => w.employeeId === workerId);
        toast({
          title: "Status Updated",
          description: `${worker?.name}'s status updated to ${status}`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update worker status. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating worker status:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating worker status.",
        variant: "destructive",
      });
    }
  };

  // Get unique departments for filter
  const departments = Array.from(new Set(workers.map((w: ExtendedWorkerProfile) => w.department)));

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user || role !== "district_officer") {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Worker Management</h1>
          <p className="text-muted-foreground">
            Manage your district's workers, track performance, and communicate
            with your team
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Broadcast Message</span>
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search workers by name, ID, department, or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="busy">Busy</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
          </SelectContent>
        </Select>
        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Workers Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">
              Total Workers
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{workers.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-gray-600">Available</span>
          </div>
          <p className="text-2xl font-bold text-green-600">
            {workers.filter((w: ExtendedWorkerProfile) => w.currentStatus === "available").length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
            <span className="text-sm font-medium text-gray-600">Busy</span>
          </div>
          <p className="text-2xl font-bold text-yellow-600">
            {workers.filter((w: ExtendedWorkerProfile) => w.currentStatus === "busy").length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-gray-500 rounded-full"></div>
            <span className="text-sm font-medium text-gray-600">Offline</span>
          </div>
          <p className="text-2xl font-bold text-gray-600">
            {workers.filter((w: ExtendedWorkerProfile) => w.currentStatus === "offline").length}
          </p>
        </div>
      </div>

      {/* Workers Table */}
      <WorkerDirectoryTable
        workers={filteredWorkers}
        loading={pageLoading}
        onViewProfile={handleViewWorkerProfile}
        onMessageWorker={handleMessageWorker}
        onAssignTask={handleAssignTask}
        onUpdateStatus={handleUpdateWorkerStatus}
      />

      {/* Worker Profile Modal */}
      {selectedWorker && (
        <WorkerProfileModal
          workerId={selectedWorker}
          worker={workers.find((w: ExtendedWorkerProfile) => w.employeeId === selectedWorker)}
          open={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
          onMessageWorker={handleMessageWorker}
          onAssignTask={handleAssignTask}
        />
      )}

      {/* Communication Modal */}
      {communicationWorker && (
        <WorkerCommunicationModal
          workerId={communicationWorker}
          worker={workers.find((w: ExtendedWorkerProfile) => w.employeeId === communicationWorker)}
          open={!!communicationWorker}
          onClose={() => setCommunicationWorker(null)}
        />
      )}
    </div>
  );
}
