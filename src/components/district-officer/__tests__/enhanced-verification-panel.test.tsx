import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { EnhancedVerificationPanel } from "../enhanced-verification-panel";
import { Issue, WorkerProfile } from "@/lib/types";
import { VerificationService } from "@/lib/verification-service";

// Mock the verification service
vi.mock("@/lib/verification-service", () => ({
  VerificationService: {
    approveTask: vi.fn(),
    rejectTask: vi.fn(),
    requestRework: vi.fn(),
  },
}));

// Mock the toast hook
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

// Mock date-fns
vi.mock("date-fns", () => ({
  formatDistanceToNow: vi.fn(() => "2 hours ago"),
  format: vi.fn(() => "2024-01-01 15:00"),
}));

describe("EnhancedVerificationPanel", () => {
  const mockWorker: WorkerProfile = {
    employeeId: "worker-1",
    name: "John Smith",
    department: "Public Works",
    position: "Senior Technician",
    phone: "+1 (555) 123-4567",
    districtId: "district-1",
    stateId: "state-1",
    isVerified: true,
    currentStatus: "available",
    activeTasksCount: 1,
    completedTasksCount: 45,
    averageCompletionTime: 18.5,
    lastActivity: new Date(),
    createdAt: new Date("2024-01-15"),
  };

  const mockCompletedTask: Issue & { worker?: WorkerProfile } = {
    id: "task-1",
    title: "Fix broken streetlight",
    description: "Streetlight on Main St is not working",
    category: "PublicSafety",
    status: "Completed",
    priority: "High",
    location: {
      address: "123 Main Street",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: ["before1.jpg", "before2.jpg"],
    completionImages: ["after1.jpg", "after2.jpg"],
    completionNotes: "Replaced bulb and tested functionality",
    districtId: "district-1",
    assignedTo: "worker-1",
    assignedBy: "officer-1",
    completedBy: "worker-1",
    createdAt: new Date("2024-01-01T10:00:00Z"),
    assignedAt: new Date("2024-01-01T11:00:00Z"),
    completedAt: new Date("2024-01-01T15:00:00Z"),
    updatedAt: new Date("2024-01-01T15:00:00Z"),
    userId: "citizen-1",
    worker: mockWorker,
  };

  const defaultProps = {
    completedTasks: [mockCompletedTask],
    loading: false,
    onApproveTask: vi.fn(),
    onRejectTask: vi.fn(),
    onRequestRework: vi.fn(),
    onViewTaskDetails: vi.fn(),
    onMessageWorker: vi.fn(),
    currentOfficerId: "officer-1",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should render the verification panel with completed tasks", () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      expect(
        screen.getByText("Enhanced Verification Queue")
      ).toBeInTheDocument();
      expect(screen.getByText("Fix broken streetlight")).toBeInTheDocument();
      expect(screen.getByText("123 Main Street")).toBeInTheDocument();
      expect(screen.getByText("John Smith")).toBeInTheDocument();
      expect(
        screen.getByText("Senior Technician • Public Works")
      ).toBeInTheDocument();
    });

    it("should show loading state", () => {
      render(<EnhancedVerificationPanel {...defaultProps} loading={true} />);

      expect(
        screen.getByText("Enhanced Verification Queue")
      ).toBeInTheDocument();
      // Should show skeleton loaders
      expect(document.querySelectorAll(".animate-pulse")).toHaveLength(3);
    });

    it("should show empty state when no tasks", () => {
      render(
        <EnhancedVerificationPanel {...defaultProps} completedTasks={[]} />
      );

      expect(screen.getByText("All caught up!")).toBeInTheDocument();
      expect(
        screen.getByText(
          "No tasks awaiting verification. Completed tasks will appear here for quality review."
        )
      ).toBeInTheDocument();
    });

    it("should display task priority badges correctly", () => {
      const highPriorityTask = {
        ...mockCompletedTask,
        priority: "High" as const,
      };
      const criticalPriorityTask = {
        ...mockCompletedTask,
        id: "task-2",
        priority: "Critical" as const,
      };

      render(
        <EnhancedVerificationPanel
          {...defaultProps}
          completedTasks={[highPriorityTask, criticalPriorityTask]}
        />
      );

      expect(screen.getAllByText("High")).toHaveLength(1);
      expect(screen.getAllByText("Critical")).toHaveLength(1);
    });

    it("should display photo counts correctly", () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      expect(screen.getByText("Before: 2")).toBeInTheDocument();
      expect(screen.getByText("After: 2")).toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    it("should sort tasks by priority by default", () => {
      const lowPriorityTask = {
        ...mockCompletedTask,
        id: "task-low",
        priority: "Low" as const,
        title: "Low Priority Task",
      };
      const criticalPriorityTask = {
        ...mockCompletedTask,
        id: "task-critical",
        priority: "Critical" as const,
        title: "Critical Priority Task",
      };

      render(
        <EnhancedVerificationPanel
          {...defaultProps}
          completedTasks={[
            lowPriorityTask,
            mockCompletedTask,
            criticalPriorityTask,
          ]}
        />
      );

      const taskTitles = screen.getAllByRole("heading", { level: 3 });
      expect(taskTitles[0]).toHaveTextContent("Critical Priority Task");
      expect(taskTitles[1]).toHaveTextContent("Fix broken streetlight"); // High priority
      expect(taskTitles[2]).toHaveTextContent("Low Priority Task");
    });

    it("should allow sorting by completion time", async () => {
      const olderTask = {
        ...mockCompletedTask,
        id: "task-older",
        title: "Older Task",
        completedAt: new Date("2024-01-01T12:00:00Z"),
      };
      const newerTask = {
        ...mockCompletedTask,
        id: "task-newer",
        title: "Newer Task",
        completedAt: new Date("2024-01-01T16:00:00Z"),
      };

      render(
        <EnhancedVerificationPanel
          {...defaultProps}
          completedTasks={[olderTask, newerTask]}
        />
      );

      // Change sort to completion time
      const sortSelect = screen.getByDisplayValue("Priority");
      fireEvent.click(sortSelect);

      const completionTimeOption = screen.getByText("Completed");
      fireEvent.click(completionTimeOption);

      await waitFor(() => {
        const taskTitles = screen.getAllByRole("heading", { level: 3 });
        expect(taskTitles[0]).toHaveTextContent("Newer Task");
        expect(taskTitles[1]).toHaveTextContent("Older Task");
      });
    });
  });

  describe("Task Actions", () => {
    it("should open quality review modal when Quality Review button is clicked", async () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
        expect(screen.getByText("Task Details")).toBeInTheDocument();
      });
    });

    it("should call onViewTaskDetails when View Details button is clicked", () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      const viewDetailsButton = screen.getByText("View Details");
      fireEvent.click(viewDetailsButton);

      expect(defaultProps.onViewTaskDetails).toHaveBeenCalledWith("task-1");
    });

    it("should call onMessageWorker when message button is clicked", () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      const messageButton = screen.getByRole("button", { name: "" }); // Message button has no text, just icon
      fireEvent.click(messageButton);

      expect(defaultProps.onMessageWorker).toHaveBeenCalledWith("worker-1");
    });
  });

  describe("Quality Assessment Modal", () => {
    beforeEach(async () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });
    });

    it("should display task information in the modal", () => {
      expect(screen.getByText("Fix broken streetlight")).toBeInTheDocument();
      expect(
        screen.getByText("Streetlight on Main St is not working")
      ).toBeInTheDocument();
      expect(screen.getByText("123 Main Street")).toBeInTheDocument();
      expect(screen.getByText("John Smith")).toBeInTheDocument();
      expect(
        screen.getByText("Replaced bulb and tested functionality")
      ).toBeInTheDocument();
    });

    it("should show worker performance metrics", () => {
      expect(screen.getByText("45")).toBeInTheDocument(); // Completed tasks
      expect(screen.getByText("18.5h")).toBeInTheDocument(); // Average time
      expect(screen.getByText("90%")).toBeInTheDocument(); // Approval rate (default)
    });

    it("should allow selecting approve action", async () => {
      const approveButton = screen.getByText("Approve");
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(screen.getByText("Quality Score")).toBeInTheDocument();
        expect(screen.getByDisplayValue("4 - Good")).toBeInTheDocument();
      });
    });

    it("should allow selecting reject action", async () => {
      const rejectButton = screen.getByText("Reject");
      fireEvent.click(rejectButton);

      await waitFor(() => {
        expect(screen.getByText("Rejection Reason")).toBeInTheDocument();
        expect(screen.getByText("Select a reason...")).toBeInTheDocument();
      });
    });

    it("should allow selecting rework action", async () => {
      const reworkButton = screen.getByText("Request Rework");
      fireEvent.click(reworkButton);

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(
            "Explain specifically what needs to be improved..."
          )
        ).toBeInTheDocument();
      });
    });

    it("should open photo comparison modal", async () => {
      const comparePhotosButton = screen.getByText("Compare Photos");
      fireEvent.click(comparePhotosButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Photo Comparison - Fix broken streetlight/)
        ).toBeInTheDocument();
        expect(screen.getByText("Before")).toBeInTheDocument();
        expect(screen.getByText("After")).toBeInTheDocument();
      });
    });
  });

  describe("Task Approval Flow", () => {
    it("should approve task with quality score and notes", async () => {
      const mockApproveTask = vi.mocked(VerificationService.approveTask);
      mockApproveTask.mockResolvedValue();

      render(<EnhancedVerificationPanel {...defaultProps} />);

      // Open modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Select approve
      const approveButton = screen.getByText("Approve");
      fireEvent.click(approveButton);

      // Add notes
      const notesTextarea = screen.getByPlaceholderText(
        "Add any additional notes about the completed work..."
      );
      fireEvent.change(notesTextarea, { target: { value: "Excellent work!" } });

      // Submit
      const submitButton = screen.getByText("Approve & Notify Citizen");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockApproveTask).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "Excellent work!",
          4
        );
        expect(defaultProps.onApproveTask).toHaveBeenCalledWith(
          "task-1",
          "Excellent work!",
          4
        );
        expect(mockToast).toHaveBeenCalledWith({
          title: "Task Approved",
          description: "Task has been approved and citizen will be notified.",
        });
      });
    });

    it("should reject task with reason and feedback", async () => {
      const mockRejectTask = vi.mocked(VerificationService.rejectTask);
      mockRejectTask.mockResolvedValue();

      render(<EnhancedVerificationPanel {...defaultProps} />);

      // Open modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Select reject
      const rejectButton = screen.getByText("Reject");
      fireEvent.click(rejectButton);

      // Select rejection reason
      const reasonSelect = screen.getByDisplayValue("Select a reason...");
      fireEvent.click(reasonSelect);
      const poorQualityOption = screen.getByText("Poor quality work");
      fireEvent.click(poorQualityOption);

      // Add feedback
      const feedbackTextarea = screen.getByPlaceholderText(
        "Provide detailed feedback about why this work is being rejected..."
      );
      fireEvent.change(feedbackTextarea, {
        target: { value: "Work does not meet standards" },
      });

      // Submit
      const submitButton = screen.getByText("Reject & Reassign");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockRejectTask).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "poor_quality",
          "Work does not meet standards"
        );
        expect(defaultProps.onRejectTask).toHaveBeenCalledWith(
          "task-1",
          "poor_quality",
          "Work does not meet standards"
        );
        expect(mockToast).toHaveBeenCalledWith({
          title: "Task Rejected",
          description: "Task has been rejected and worker will be notified.",
          variant: "destructive",
        });
      });
    });

    it("should request rework with feedback", async () => {
      const mockRequestRework = vi.mocked(VerificationService.requestRework);
      mockRequestRework.mockResolvedValue();

      render(<EnhancedVerificationPanel {...defaultProps} />);

      // Open modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Select rework
      const reworkButton = screen.getByText("Request Rework");
      fireEvent.click(reworkButton);

      // Add feedback
      const feedbackTextarea = screen.getByPlaceholderText(
        "Explain specifically what needs to be improved..."
      );
      fireEvent.change(feedbackTextarea, {
        target: { value: "Please improve the finish quality" },
      });

      // Submit
      const submitButton = screen.getByText("Request Rework");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockRequestRework).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "Please improve the finish quality"
        );
        expect(defaultProps.onRequestRework).toHaveBeenCalledWith(
          "task-1",
          "Please improve the finish quality"
        );
        expect(mockToast).toHaveBeenCalledWith({
          title: "Rework Requested",
          description: "Worker has been notified to improve the work.",
        });
      });
    });

    it("should handle service errors gracefully", async () => {
      const mockApproveTask = vi.mocked(VerificationService.approveTask);
      mockApproveTask.mockRejectedValue(new Error("Service error"));

      render(<EnhancedVerificationPanel {...defaultProps} />);

      // Open modal and approve
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      const approveButton = screen.getByText("Approve");
      fireEvent.click(approveButton);

      const submitButton = screen.getByText("Approve & Notify Citizen");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "Error",
          description: "Failed to process verification. Please try again.",
          variant: "destructive",
        });
      });
    });
  });

  describe("Photo Comparison Modal", () => {
    it("should switch between side-by-side and overlay modes", async () => {
      render(<EnhancedVerificationPanel {...defaultProps} />);

      // Open quality review modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Open photo comparison
      const comparePhotosButton = screen.getByText("Compare Photos");
      fireEvent.click(comparePhotosButton);

      await waitFor(() => {
        expect(screen.getByText("Side by Side")).toBeInTheDocument();
        expect(screen.getByText("Overlay")).toBeInTheDocument();
      });

      // Switch to overlay mode
      const overlayButton = screen.getByText("Overlay");
      fireEvent.click(overlayButton);

      await waitFor(() => {
        expect(screen.getByText("Overlay Comparison")).toBeInTheDocument();
      });
    });

    it("should navigate between multiple photos", async () => {
      const taskWithManyPhotos = {
        ...mockCompletedTask,
        images: ["before1.jpg", "before2.jpg", "before3.jpg"],
        completionImages: ["after1.jpg", "after2.jpg"],
      };

      render(
        <EnhancedVerificationPanel
          {...defaultProps}
          completedTasks={[taskWithManyPhotos]}
        />
      );

      // Open modals
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      const comparePhotosButton = screen.getByText("Compare Photos");
      fireEvent.click(comparePhotosButton);

      await waitFor(() => {
        expect(screen.getByText("Before Photo 1 of 3")).toBeInTheDocument();
        expect(screen.getByText("After Photo 1 of 2")).toBeInTheDocument();
      });

      // Should show navigation buttons for multiple photos
      const beforePhoto2Button = screen.getByText("2");
      fireEvent.click(beforePhoto2Button);

      await waitFor(() => {
        expect(screen.getByText("Before Photo 2 of 3")).toBeInTheDocument();
      });
    });
  });
});
