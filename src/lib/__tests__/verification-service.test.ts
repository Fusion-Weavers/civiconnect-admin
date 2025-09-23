import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VerificationService } from "../verification-service";
import { CitizenNotificationService } from "../citizen-notification-service";
import { db } from "../firebase";
import { Issue, IssueStatus } from "../types";

// Mock Firebase
vi.mock("../firebase", () => ({
  db: {},
}));

// Mock Firestore functions
const mockUpdateDoc = vi.fn();
const mockAddDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockGetDocs = vi.fn();
const mockDoc = vi.fn();
const mockCollection = vi.fn();
const mockQuery = vi.fn();
const mockWhere = vi.fn();
const mockServerTimestamp = vi.fn(() => new Date());

vi.mock("firebase/firestore", () => ({
  updateDoc: mockUpdateDoc,
  addDoc: mockAddDoc,
  getDoc: mockGetDoc,
  getDocs: mockGetDocs,
  doc: mockDoc,
  collection: mockCollection,
  query: mockQuery,
  where: mockWhere,
  serverTimestamp: mockServerTimestamp,
}));

// Mock CitizenNotificationService
vi.mock("../citizen-notification-service", () => ({
  CitizenNotificationService: {
    notifyCitizen: vi.fn(),
  },
}));

describe("VerificationService", () => {
  const mockIssue: Issue = {
    id: "test-issue-1",
    title: "Test Issue",
    description: "Test description",
    category: "PublicWorks",
    status: "Completed",
    priority: "Medium",
    location: {
      address: "123 Test St",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: ["before1.jpg", "before2.jpg"],
    completionImages: ["after1.jpg", "after2.jpg"],
    districtId: "district-1",
    assignedTo: "worker-1",
    assignedBy: "officer-1",
    completedBy: "worker-1",
    completionNotes: "Work completed successfully",
    createdAt: new Date("2024-01-01T10:00:00Z"),
    assignedAt: new Date("2024-01-01T11:00:00Z"),
    completedAt: new Date("2024-01-01T15:00:00Z"),
    updatedAt: new Date("2024-01-01T15:00:00Z"),
    userId: "citizen-1",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock successful document retrieval
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => mockIssue,
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("approveTask", () => {
    it("should approve a task and update status to Verified", async () => {
      const taskId = "test-issue-1";
      const verifiedBy = "officer-1";
      const notes = "Great work!";
      const qualityScore = 5;

      await VerificationService.approveTask(
        taskId,
        verifiedBy,
        notes,
        qualityScore
      );

      // Verify issue status was updated
      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          status: "Verified",
          verifiedBy,
          verificationNotes: notes,
          qualityScore,
        })
      );

      // Verify verification decision was recorded
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          taskId,
          decision: "approved",
          verifiedBy,
          notes,
          qualityScore,
        })
      );

      // Verify citizen notification was sent
      expect(CitizenNotificationService.notifyCitizen).toHaveBeenCalledWith(
        mockIssue,
        "task_verified",
        expect.objectContaining({
          verificationNotes: notes,
          qualityScore,
          completionTime: 4, // 4 hours between assigned and completed
        })
      );
    });

    it("should handle approval without notes or quality score", async () => {
      const taskId = "test-issue-1";
      const verifiedBy = "officer-1";

      await VerificationService.approveTask(taskId, verifiedBy);

      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          status: "Verified",
          verifiedBy,
        })
      );

      expect(CitizenNotificationService.notifyCitizen).toHaveBeenCalledWith(
        mockIssue,
        "task_verified",
        expect.objectContaining({
          verificationNotes: undefined,
          qualityScore: undefined,
        })
      );
    });

    it("should throw error if task not found", async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => false,
      });

      await expect(
        VerificationService.approveTask("nonexistent-task", "officer-1")
      ).rejects.toThrow("Task not found");
    });
  });

  describe("rejectTask", () => {
    it("should reject a task and reset status to Assigned", async () => {
      const taskId = "test-issue-1";
      const verifiedBy = "officer-1";
      const rejectionReason = "poor_quality";
      const feedback = "Work does not meet standards";

      await VerificationService.rejectTask(
        taskId,
        verifiedBy,
        rejectionReason,
        feedback
      );

      // Verify issue status was reset
      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          status: "Assigned",
          verificationNotes: `Rejected: ${rejectionReason}. ${feedback}`,
          completedAt: null,
          completedBy: null,
          completionImages: null,
          completionNotes: null,
        })
      );

      // Verify verification decision was recorded
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          taskId,
          decision: "rejected",
          verifiedBy,
          notes: feedback,
          rejectionReason,
        })
      );
    });

    it("should throw error if task not found", async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => false,
      });

      await expect(
        VerificationService.rejectTask(
          "nonexistent-task",
          "officer-1",
          "poor_quality",
          "Bad work"
        )
      ).rejects.toThrow("Task not found");
    });
  });

  describe("requestRework", () => {
    it("should request rework and set status to In Progress", async () => {
      const taskId = "test-issue-1";
      const verifiedBy = "officer-1";
      const feedback = "Please improve the finish quality";

      await VerificationService.requestRework(taskId, verifiedBy, feedback);

      // Verify issue status was updated
      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          status: "In Progress",
          verificationNotes: `Rework requested: ${feedback}`,
        })
      );

      // Verify verification decision was recorded
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          taskId,
          decision: "rework_requested",
          verifiedBy,
          notes: feedback,
        })
      );

      // Verify citizen notification was sent
      expect(CitizenNotificationService.notifyCitizen).toHaveBeenCalledWith(
        mockIssue,
        "rework_in_progress"
      );
    });

    it("should throw error if task not found", async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => false,
      });

      await expect(
        VerificationService.requestRework(
          "nonexistent-task",
          "officer-1",
          "Needs improvement"
        )
      ).rejects.toThrow("Task not found");
    });
  });

  describe("getVerificationHistory", () => {
    it("should return verification history for a task", async () => {
      const mockVerifications = [
        {
          taskId: "test-issue-1",
          decision: "rework_requested",
          verifiedBy: "officer-1",
          notes: "Needs improvement",
          timestamp: new Date(),
        },
        {
          taskId: "test-issue-1",
          decision: "approved",
          verifiedBy: "officer-1",
          notes: "Good work",
          qualityScore: 4,
          timestamp: new Date(),
        },
      ];

      mockGetDocs.mockResolvedValue({
        docs: mockVerifications.map((v) => ({ data: () => v })),
      });

      const history = await VerificationService.getVerificationHistory(
        "test-issue-1"
      );

      expect(history).toEqual(mockVerifications);
      expect(mockQuery).toHaveBeenCalled();
      expect(mockWhere).toHaveBeenCalledWith("taskId", "==", "test-issue-1");
    });

    it("should return empty array on error", async () => {
      mockGetDocs.mockRejectedValue(new Error("Database error"));

      const history = await VerificationService.getVerificationHistory(
        "test-issue-1"
      );

      expect(history).toEqual([]);
    });
  });

  describe("getCitizenNotifications", () => {
    it("should return citizen notifications for a user", async () => {
      const mockNotifications = [
        {
          id: "notif-1",
          userId: "citizen-1",
          issueId: "test-issue-1",
          type: "task_verified",
          title: "Issue Resolved",
          message: "Your issue has been resolved",
          status: "unread",
          createdAt: new Date(),
        },
      ];

      mockGetDocs.mockResolvedValue({
        docs: mockNotifications.map((n) => ({
          id: n.id,
          data: () => ({ ...n, id: undefined }),
        })),
      });

      const notifications = await VerificationService.getCitizenNotifications(
        "citizen-1"
      );

      expect(notifications).toEqual(mockNotifications);
      expect(mockWhere).toHaveBeenCalledWith("userId", "==", "citizen-1");
    });

    it("should return empty array on error", async () => {
      mockGetDocs.mockRejectedValue(new Error("Database error"));

      const notifications = await VerificationService.getCitizenNotifications(
        "citizen-1"
      );

      expect(notifications).toEqual([]);
    });
  });

  describe("getWorkerNotifications", () => {
    it("should return worker notifications for a worker", async () => {
      const mockNotifications = [
        {
          id: "notif-1",
          workerId: "worker-1",
          issueId: "test-issue-1",
          type: "task_approved",
          title: "Task Approved",
          message: "Your work has been approved",
          status: "unread",
          createdAt: new Date(),
        },
      ];

      mockGetDocs.mockResolvedValue({
        docs: mockNotifications.map((n) => ({
          id: n.id,
          data: () => ({ ...n, id: undefined }),
        })),
      });

      const notifications = await VerificationService.getWorkerNotifications(
        "worker-1"
      );

      expect(notifications).toEqual(mockNotifications);
      expect(mockWhere).toHaveBeenCalledWith("workerId", "==", "worker-1");
    });

    it("should return empty array on error", async () => {
      mockGetDocs.mockRejectedValue(new Error("Database error"));

      const notifications = await VerificationService.getWorkerNotifications(
        "worker-1"
      );

      expect(notifications).toEqual([]);
    });
  });
});
