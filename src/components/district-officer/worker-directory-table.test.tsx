import { render, screen } from "@testing-library/react";
import { WorkerDirectoryTable } from "./worker-directory-table";
import { WorkerProfile } from "@/lib/types";

const mockWorkers: WorkerProfile[] = [
  {
    employeeId: "worker-1",
    name: "John Smith",
    department: "Public Works",
    position: "Field Technician",
    phone: "+1 (555) 123-4567",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 0,
    completedTasksCount: 45,
    averageCompletionTime: 18.5,
    lastActivity: new Date(),
    createdAt: new Date("2024-01-15"),
  },
];

describe("WorkerDirectoryTable", () => {
  it("renders worker directory table", () => {
    render(<WorkerDirectoryTable workers={mockWorkers} />);

    expect(screen.getByText("Worker Directory")).toBeInTheDocument();
    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(
      screen.getByText("Field Technician • Public Works")
    ).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<WorkerDirectoryTable workers={[]} loading={true} />);

    expect(screen.getByText("Worker Directory")).toBeInTheDocument();
  });

  it("shows empty state when no workers", () => {
    render(<WorkerDirectoryTable workers={[]} />);

    expect(screen.getByText("No workers found")).toBeInTheDocument();
  });
});
