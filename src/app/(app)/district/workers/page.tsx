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

// Mock data for demonstration
const mockWorkers: (WorkerProfile & {
  currentTask?: any;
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
})[] = [
  {
    employeeId: "worker-1",
    name: "John Smith",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 123-4567",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "busy",
    activeTasksCount: 2,
    completedTasksCount: 45,
    averageCompletionTime: 18.5,
    lastActivity: new Date(Date.now() - 30 * 60 * 1000),
    createdAt: new Date("2024-01-15"),
    currentTask: {
      id: "task-1",
      title: "Fix pothole on Main St",
      location: "123 Main Street",
      priority: "High",
      assignedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      estimatedCompletion: new Date(Date.now() + 4 * 60 * 60 * 1000),
    },
    performanceMetrics: {
      thisMonth: {
        tasksCompleted: 12,
        averageRating: 4.8,
        onTimeCompletion: 92,
      },
      lastMonth: {
        tasksCompleted: 15,
        averageRating: 4.6,
        onTimeCompletion: 87,
      },
    },
    taskHistory: [
      {
        id: "task-h1",
        title: "Repair streetlight on Oak Ave",
        description: "Replace broken bulb and check wiring",
        category: "PublicSafety",
        status: "Verified",
        priority: "Medium",
        location: {
          address: "456 Oak Avenue",
          lat: 40.713,
          lng: -74.008,
          districtId: "district-1",
        },
        images: [],
        districtId: "district-1",
        assignedTo: "worker-1",
        completedBy: "worker-1",
        verifiedBy: "officer-1",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
        userId: "citizen-1",
      },
    ],
  },
  {
    employeeId: "worker-2",
    name: "Sarah Johnson",
    department: "Utilities",
    position: "Senior Technician",
    phone: "+1 (555) 234-5678",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 0,
    completedTasksCount: 67,
    averageCompletionTime: 14.2,
    lastActivity: new Date(Date.now() - 15 * 60 * 1000),
    createdAt: new Date("2024-01-20"),
    performanceMetrics: {
      thisMonth: {
        tasksCompleted: 18,
        averageRating: 4.9,
        onTimeCompletion: 95,
      },
      lastMonth: {
        tasksCompleted: 16,
        averageRating: 4.8,
        onTimeCompletion: 94,
      },
    },
    taskHistory: [],
  },
  {
    employeeId: "worker-3",
    name: "Mike Rodriguez",
    department: "Parks & Recreation",
    position: "Maintenance Worker",
    phone: "+1 (555) 345-6789",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 1,
    completedTasksCount: 32,
    averageCompletionTime: 22.1,
    lastActivity: new Date(Date.now() - 45 * 60 * 1000),
    createdAt: new Date("2024-02-01"),
    performanceMetrics: {
      thisMonth: {
        tasksCompleted: 8,
        averageRating: 4.5,
        onTimeCompletion: 85,
      },
      lastMonth: {
        tasksCompleted: 10,
        averageRating: 4.4,
        onTimeCompletion: 80,
      },
    },
    taskHistory: [],
  },
  {
    employeeId: "worker-4",
    name: "Lisa Chen",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 456-7890",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "offline",
    activeTasksCount: 0,
    completedTasksCount: 28,
    averageCompletionTime: 19.8,
    lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000),
    createdAt: new Date("2024-01-25"),
    performanceMetrics: {
      thisMonth: {
        tasksCompleted: 6,
        averageRating: 4.3,
        onTimeCompletion: 78,
      },
      lastMonth: {
        tasksCompleted: 9,
        averageRating: 4.2,
        onTimeCompletion: 82,
      },
    },
    taskHistory: [],
  },
  {
    employeeId: "worker-5",
    name: "David Wilson",
    department: "Code Enforcement",
    position: "Inspector",
    phone: "+1 (555) 567-8901",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "busy",
    activeTasksCount: 3,
    completedTasksCount: 89,
    averageCompletionTime: 16.7,
    lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000),
    createdAt: new Date("2023-12-10"),
    performanceMetrics: {
      thisMonth: {
        tasksCompleted: 22,
        averageRating: 4.7,
        onTimeCompletion: 91,
      },
      lastMonth: {
        tasksCompleted: 20,
        averageRating: 4.6,
        onTimeCompletion: 88,
      },
    },
    taskHistory: [],
  },
];

export default function WorkersPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [workers, setWorkers] = useState(mockWorkers);
  const [filteredWorkers, setFilteredWorkers] = useState(mockWorkers);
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
    // Simulate loading workers data
    const loadWorkersData = async () => {
      setPageLoading(true);
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setPageLoading(false);
    };

    if (user && role === "district_officer") {
      loadWorkersData();
    }
  }, [user, role]);

  // Filter workers based on search and filters
  useEffect(() => {
    let filtered = workers;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (worker) =>
          worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          worker.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (worker) => worker.currentStatus === statusFilter
      );
    }

    // Department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter(
        (worker) => worker.department === departmentFilter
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
    const worker = workers.find((w) => w.employeeId === workerId);
    toast({
      title: "Assign Task",
      description: `Opening task assignment interface for ${worker?.name}`,
    });
    // In a real app, this would navigate to task assignment page
    router.push(`/district/issues/assign?workerId=${workerId}`);
  };

  const handleUpdateWorkerStatus = (
    workerId: string,
    status: WorkerProfile["currentStatus"]
  ) => {
    setWorkers((prev) =>
      prev.map((worker) =>
        worker.employeeId === workerId
          ? { ...worker, currentStatus: status, lastActivity: new Date() }
          : worker
      )
    );

    const worker = workers.find((w) => w.employeeId === workerId);
    toast({
      title: "Status Updated",
      description: `${worker?.name}'s status updated to ${status}`,
    });
  };

  // Get unique departments for filter
  const departments = Array.from(new Set(workers.map((w) => w.department)));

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
            {workers.filter((w) => w.currentStatus === "available").length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
            <span className="text-sm font-medium text-gray-600">Busy</span>
          </div>
          <p className="text-2xl font-bold text-yellow-600">
            {workers.filter((w) => w.currentStatus === "busy").length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-gray-500 rounded-full"></div>
            <span className="text-sm font-medium text-gray-600">Offline</span>
          </div>
          <p className="text-2xl font-bold text-gray-600">
            {workers.filter((w) => w.currentStatus === "offline").length}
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
          worker={workers.find((w) => w.employeeId === selectedWorker)}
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
          worker={workers.find((w) => w.employeeId === communicationWorker)}
          open={!!communicationWorker}
          onClose={() => setCommunicationWorker(null)}
        />
      )}
    </div>
  );
}
