import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { EnhancedVerificationPanel } from "../enhanced-verification-panel";
import { QualityControlWorkflow } from "../quality-control-workflow";
import { Issue, WorkerProfile } from "@/lib/types";
import { VerificationService } from "@/lib/verification-service";
import { CitizenNotificationService } from "@/lib/citizen-notification-service";

// Mock services
vi.mock("@/lib/verification-service", () => ({
  VerificationService: {
    approveTask: vi.fn(),
    rejectTask: vi.fn(),
    requestRework: vi.fn(),
    getVerificationHistory: vi.fn(),
  },
}));

vi.mock("@/lib/citizen-notification-service", () => ({
  CitizenNotificationService: {
    notifyCitizen: vi.fn(),
  },
}));

// Mock hooks
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

// Mock date-fns
vi.mock("date-fns", () => ({
  formatDistanceToNow: vi.fn(() => "2 hours ago"),
  format: vi.fn(() => "2024-01-01 15:00"),
}));

describe("Verification Workflow Integration", () => {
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

  const mockReworkRequest = {
    id: "rework-1",
    issueId: "task-1",
    workerId: "worker-1",
    requestedBy: "officer-1",
    requestedAt: new Date("2024-01-01T16:00:00Z"),
    reason: "Quality does not meet standards",
    feedback: "Please improve the finish and ensure proper testing",
    status: "pending" as const,
    priority: "high" as const,
  };

  const mockQualityMetrics = {
    totalVerifications: 150,
    approvalRate: 0.85,
    reworkRate: 0.12,
    rejectionRate: 0.03,
    averageVerificationTime: 25,
    qualityTrend: "improving" as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Complete Verification Workflow", () => {
    it("should handle complete approval workflow with citizen notification", async () => {
      const mockApproveTask = vi.mocked(VerificationService.approveTask);
      const mockNotifyCitizen = vi.mocked(
        CitizenNotificationService.notifyCitizen
      );

      mockApproveTask.mockResolvedValue();
      mockNotifyCitizen.mockResolvedValue();

      const onApproveTask = vi.fn();

      render(
        <EnhancedVerificationPanel
          completedTasks={[mockCompletedTask]}
          loading={false}
          onApproveTask={onApproveTask}
          onRejectTask={vi.fn()}
          onRequestRework={vi.fn()}
          onViewTaskDetails={vi.fn()}
          onMessageWorker={vi.fn()}
          currentOfficerId="officer-1"
        />
      );

      // Open verification modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Select approve action
      const approveButton = screen.getByText("Approve");
      fireEvent.click(approveButton);

      // Add quality score and notes
      const qualitySelect = screen.getByDisplayValue("4 - Good");
      fireEvent.click(qualitySelect);
      const excellentOption = screen.getByText("5 - Excellent");
      fireEvent.click(excellentOption);

      const notesTextarea = screen.getByPlaceholderText(
        "Add any additional notes about the completed work..."
      );
      fireEvent.change(notesTextarea, {
        target: { value: "Outstanding work quality!" },
      });

      // Submit approval
      const submitButton = screen.getByText("Approve & Notify Citizen");
      fireEvent.click(submitButton);

      await waitFor(() => {
        // Verify service calls
        expect(mockApproveTask).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "Outstanding work quality!",
          5
        );

        // Verify callback
        expect(onApproveTask).toHaveBeenCalledWith(
          "task-1",
          "Outstanding work quality!",
          5
        );

        // Verify success toast
        expect(mockToast).toHaveBeenCalledWith({
          title: "Task Approved",
          description: "Task has been approved and citizen will be notified.",
        });
      });
    });

    it("should handle complete rejection workflow with reassignment", async () => {
      const mockRejectTask = vi.mocked(VerificationService.rejectTask);
      mockRejectTask.mockResolvedValue();

      const onRejectTask = vi.fn();

      render(
        <EnhancedVerificationPanel
          completedTasks={[mockCompletedTask]}
          loading={false}
          onApproveTask={vi.fn()}
          onRejectTask={onRejectTask}
          onRequestRework={vi.fn()}
          onViewTaskDetails={vi.fn()}
          onMessageWorker={vi.fn()}
          currentOfficerId="officer-1"
        />
      );

      // Open verification modal
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      // Select reject action
      const rejectButton = screen.getByText("Reject");
      fireEvent.click(rejectButton);

      // Select rejection reason
      const reasonSelect = screen.getByDisplayValue("Select a reason...");
      fireEvent.click(reasonSelect);
      const safetyOption = screen.getByText("Safety concerns");
      fireEvent.click(safetyOption);

      // Add detailed feedback
      const feedbackTextarea = screen.getByPlaceholderText(
        "Provide detailed feedback about why this work is being rejected..."
      );
      fireEvent.change(feedbackTextarea, {
        target: {
          value:
            "Work poses safety risks and must be completely redone by a different worker",
        },
      });

      // Submit rejection
      const submitButton = screen.getByText("Reject & Reassign");
      fireEvent.click(submitButton);

      await waitFor(() => {
        // Verify service calls
        expect(mockRejectTask).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "safety_concerns",
          "Work poses safety risks and must be completely redone by a different worker"
        );

        // Verify callback
        expect(onRejectTask).toHaveBeenCalledWith(
          "task-1",
          "safety_concerns",
          "Work poses safety risks and must be completely redone by a different worker"
        );

        // Verify error toast (rejection is treated as destructive)
        expect(mockToast).toHaveBeenCalledWith({
          title: "Task Rejected",
          description: "Task has been rejected and worker will be notified.",
          variant: "destructive",
        });
      });
    });

    it("should handle complete rework workflow with quality control tracking", async () => {
      const mockRequestRework = vi.mocked(VerificationService.requestRework);
      mockRequestRework.mockResolvedValue();

      const onRequestRework = vi.fn();
      const onUpdateReworkStatus = vi.fn();

      // First render verification panel for rework request
      const { rerender } = render(
        <EnhancedVerificationPanel
          completedTasks={[mockCompletedTask]}
          loading={false}
          onApproveTask={vi.fn()}
          onRejectTask={vi.fn()}
          onRequestRework={onRequestRework}
          onViewTaskDetails={vi.fn()}
          onMessageWorker={vi.fn()}
          currentOfficerId="officer-1"
        />
      );

      // Open verification modal and request rework
      const qualityReviewButton = screen.getByText("Quality Review");
      fireEvent.click(qualityReviewButton);

      await waitFor(() => {
        expect(
          screen.getByText("Quality Assessment & Verification")
        ).toBeInTheDocument();
      });

      const reworkButton = screen.getByText("Request Rework");
      fireEvent.click(reworkButton);

      const feedbackTextarea = screen.getByPlaceholderText(
        "Explain specifically what needs to be improved..."
      );
      fireEvent.change(feedbackTextarea, {
        target: {
          value:
            "Please improve the finish quality and ensure all connections are secure",
        },
      });

      const submitButton = screen.getByText("Request Rework");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockRequestRework).toHaveBeenCalledWith(
          "task-1",
          "officer-1",
          "Please improve the finish quality and ensure all connections are secure"
        );
        expect(onRequestRework).toHaveBeenCalledWith(
          "task-1",
          "Please improve the finish quality and ensure all connections are secure"
        );
      });

      // Now render quality control workflow to track the rework
      rerender(
        <QualityControlWorkflow
          issues={[mockCompletedTask]}
          workers={[mockWorker]}
          reworkRequests={[mockReworkRequest]}
          qualityMetrics={mockQualityMetrics}
          currentOfficerId="officer-1"
          onUpdateReworkStatus={onUpdateReworkStatus}
          onEscalateRework={vi.fn()}
          onMessageWorker={vi.fn()}
          onViewIssueDetails={vi.fn()}
        />
      );

      // Verify rework request appears in quality control
      expect(screen.getByText("Rework Requests")).toBeInTheDocument();
      expect(screen.getByText("Fix broken streetlight")).toBeInTheDocument();
      expect(
        screen.getByText("Quality does not meet standards")
      ).toBeInTheDocument();

      // Open rework details
      const viewDetailsButton = screen.getByText("View Details");
      fireEvent.click(viewDetailsButton);

      await waitFor(() => {
        expect(screen.getByText("Rework Request Details")).toBeInTheDocument();
        expect(
          screen.getByText(
            "Please improve the finish and ensure proper testing"
          )
        ).toBeInTheDocument();
      });

      // Mark rework as completed
      const markCompletedButton = screen.getByText("Mark Completed");
      fireEvent.click(markCompletedButton);

      await waitFor(() => {
        expect(onUpdateReworkStatus).toHaveBeenCalledWith(
          "rework-1",
          "completed"
        );
        expect(mockToast).toHaveBeenCalledWith({
          title: "Status Updated",
          description: "Rework request status updated to completed",
        });
      });
    });

    it("should handle error scenarios gracefully", async () => {
      const mockApproveTask = vi.mocked(VerificationService.approveTask);
      mockApproveTask.mockRejectedValue(new Error("Network error"));

      render(
        <EnhancedVerificationPanel
          completedTasks={[mockCompletedTask]}
          loading={false}
          onApproveTask={vi.fn()}
          onRejectTask={vi.fn()}
          onRequestRework={vi.fn()}
          onViewTaskDetails={vi.fn()}
          onMessageWorker={vi.fn()}
          currentOfficerId="officer-1"
        />
      );

      // Attempt approval that will fail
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

    it("should display quality metrics correctly in quality control workflow", () => {
      render(
        <QualityControlWorkflow
          issues={[mockCompletedTask]}
          workers={[mockWorker]}
          reworkRequests={[mockReworkRequest]}
          qualityMetrics={mockQualityMetrics}
          currentOfficerId="officer-1"
          onUpdateReworkStatus={vi.fn()}
          onEscalateRework={vi.fn()}
          onMessageWorker={vi.fn()}
          onViewIssueDetails={vi.fn()}
        />
      );

      // Verify quality metrics are displayed
      expect(screen.getByText("150")).toBeInTheDocument(); // Total verifications
      expect(screen.getByText("85.0%")).toBeInTheDocument(); // Approval rate
      expect(screen.getByText("12.0%")).toBeInTheDocument(); // Rework rate
      expect(screen.getByText("Improving")).toBeInTheDocument(); // Quality trend
    });

    it("should filter rework requests by status and priority", async () => {
      const multipleReworkRequests = [
        mockReworkRequest,
        {
          ...mockReworkRequest,
          id: "rework-2",
          status: "completed" as const,
          priority: "low" as const,
        },
        {
          ...mockReworkRequest,
          id: "rework-3",
          status: "escalated" as const,
          priority: "critical" as const,
        },
      ];

      render(
        <QualityControlWorkflow
          issues={[mockCompletedTask]}
          workers={[mockWorker]}
          reworkRequests={multipleReworkRequests}
          qualityMetrics={mockQualityMetrics}
          currentOfficerId="officer-1"
          onUpdateReworkStatus={vi.fn()}
          onEscalateRework={vi.fn()}
          onMessageWorker={vi.fn()}
          onViewIssueDetails={vi.fn()}
        />
      );

      // Initially should show all 3 requests
      expect(screen.getByText("3")).toBeInTheDocument(); // Badge count

      // Filter by completed status
      const statusSelect = screen.getByDisplayValue("All Status");
      fireEvent.click(statusSelect);
      const completedOption = screen.getByText("Completed");
      fireEvent.click(completedOption);

      await waitFor(() => {
        expect(screen.getByText("1")).toBeInTheDocument(); // Should show 1 request
      });

      // Filter by critical priority
      const prioritySelect = screen.getByDisplayValue("All Priority");
      fireEvent.click(prioritySelect);
      const criticalOption = screen.getByText("Critical");
      fireEvent.click(criticalOption);

      await waitFor(() => {
        expect(screen.getByText("0")).toBeInTheDocument(); // Should show 0 (no completed + critical)
      });
    });
  });

  describe("Photo Comparison Integration", () => {
    it("should handle photo comparison workflow", async () => {
      render(
        <EnhancedVerificationPanel
          completedTasks={[mockCompletedTask]}
          loading={false}
          onApproveTask={vi.fn()}
          onRejectTask={vi.fn()}
          onRequestRework={vi.fn()}
          onViewTaskDetails={vi.fn()}
          onMessageWorker={vi.fn()}
          currentOfficerId="officer-1"
        />
      );

      // Open verification modal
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
        expect(
          screen.getByText(/Photo Comparison - Fix broken streetlight/)
        ).toBeInTheDocument();
        expect(screen.getByText("Before Photo 1 of 2")).toBeInTheDocument();
        expect(screen.getByText("After Photo 1 of 2")).toBeInTheDocument();
      });

      // Test mode switching
      const overlayButton = screen.getByText("Overlay");
      fireEvent.click(overlayButton);

      await waitFor(() => {
        expect(screen.getByText("Overlay Comparison")).toBeInTheDocument();
      });

      // Close photo comparison
      const closeButton = screen.getByText("Close Comparison");
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByText("Photo Comparison")).not.toBeInTheDocument();
      });
    });
  });
});
