import { render, screen, fireEvent } from "@testing-library/react";
import { WorkerDirectoryTable } from "./worker-directory-table";
import { WorkerProfileModal } from "./worker-profile-modal";
import { WorkerCommunicationModal } from "./worker-communication-modal";
import { WorkerProfile } from "@/lib/types";

const mockWorker: WorkerProfile = {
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
};

describe("Worker Management System", () => {
  describe("WorkerDirectoryTable", () => {
    it("renders worker directory with worker information", () => {
      render(<WorkerDirectoryTable workers={[mockWorker]} />);

      expect(screen.getByText("Worker Directory")).toBeInTheDocument();
      expect(screen.getByText("John Smith")).toBeInTheDocument();
      expect(
        screen.getByText("Field Technician • Public Works")
      ).toBeInTheDocument();
      expect(screen.getByText("+1 (555) 123-4567")).toBeInTheDocument();
    });

    it("shows worker status correctly", () => {
      render(<WorkerDirectoryTable workers={[mockWorker]} />);

      expect(screen.getByText("available")).toBeInTheDocument();
    });

    it("displays performance metrics", () => {
      render(<WorkerDirectoryTable workers={[mockWorker]} />);

      expect(screen.getByText("45 total completed")).toBeInTheDocument();
      expect(screen.getByText("18.5h")).toBeInTheDocument();
    });

    it("calls callback functions when buttons are clicked", () => {
      const onViewProfile = jest.fn();
      const onMessageWorker = jest.fn();

      render(
        <WorkerDirectoryTable
          workers={[mockWorker]}
          onViewProfile={onViewProfile}
          onMessageWorker={onMessageWorker}
        />
      );

      const messageButton = screen.getByRole("button", { name: /message/i });
      fireEvent.click(messageButton);

      expect(onMessageWorker).toHaveBeenCalledWith("worker-1");
    });
  });

  describe("WorkerProfileModal", () => {
    it("renders worker profile information", () => {
      render(
        <WorkerProfileModal
          workerId="worker-1"
          worker={mockWorker}
          open={true}
          onClose={() => {}}
        />
      );

      expect(screen.getByText("John Smith")).toBeInTheDocument();
      expect(
        screen.getByText("Field Technician • Public Works")
      ).toBeInTheDocument();
    });

    it("shows basic information tab", () => {
      render(
        <WorkerProfileModal
          workerId="worker-1"
          worker={mockWorker}
          open={true}
          onClose={() => {}}
        />
      );

      expect(screen.getByText("Basic Information")).toBeInTheDocument();
      expect(screen.getByText("Employee ID")).toBeInTheDocument();
      expect(screen.getByText("worker-1")).toBeInTheDocument();
    });

    it("displays performance and history tabs", () => {
      render(
        <WorkerProfileModal
          workerId="worker-1"
          worker={mockWorker}
          open={true}
          onClose={() => {}}
        />
      );

      expect(screen.getByText("Performance")).toBeInTheDocument();
      expect(screen.getByText("Task History")).toBeInTheDocument();
    });
  });

  describe("WorkerCommunicationModal", () => {
    it("renders communication interface", () => {
      render(
        <WorkerCommunicationModal
          workerId="worker-1"
          worker={mockWorker}
          open={true}
          onClose={() => {}}
        />
      );

      expect(screen.getByText("John Smith")).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("Type your message...")
      ).toBeInTheDocument();
    });

    it("shows worker status in communication header", () => {
      render(
        <WorkerCommunicationModal
          workerId="worker-1"
          worker={mockWorker}
          open={true}
          onClose={() => {}}
        />
      );

      expect(screen.getByText("available")).toBeInTheDocument();
    });
  });
});
