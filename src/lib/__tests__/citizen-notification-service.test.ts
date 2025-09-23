import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CitizenNotificationService } from "../citizen-notification-service";
import { Issue } from "../types";

// Mock Firebase
vi.mock("../firebase", () => ({
  db: {},
}));

// Mock Firestore functions
const mockAddDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockGetDocs = vi.fn();
const mockUpdateDoc = vi.fn();
const mockDoc = vi.fn();
const mockCollection = vi.fn();
const mockQuery = vi.fn();
const mockWhere = vi.fn();
const mockOrderBy = vi.fn();
const mockLimit = vi.fn();
const mockServerTimestamp = vi.fn(() => new Date());

vi.mock("firebase/firestore", () => ({
  addDoc: mockAddDoc,
  getDoc: mockGetDoc,
  getDocs: mockGetDocs,
  updateDoc: mockUpdateDoc,
  doc: mockDoc,
  collection: mockCollection,
  query: mockQuery,
  where: mockWhere,
  orderBy: mockOrderBy,
  limit: mockLimit,
  serverTimestamp: mockServerTimestamp,
}));

describe("CitizenNotificationService", () => {
  const mockIssue: Issue = {
    id: "test-issue-1",
    title: "Broken streetlight",
    description: "Streetlight is not working",
    category: "PublicSafety",
    status: "Completed",
    priority: "High",
    location: {
      address: "123 Main St",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: ["before1.jpg"],
    completionImages: ["after1.jpg"],
    districtId: "district-1",
    assignedTo: "worker-1",
    assignedBy: "officer-1",
    completedBy: "worker-1",
    completionNotes: "Streetlight replaced",
    createdAt: new Date("2024-01-01T10:00:00Z"),
    assignedAt: new Date("2024-01-01T11:00:00Z"),
    completedAt: new Date("2024-01-01T15:00:00Z"),
    updatedAt: new Date("2024-01-01T15:00:00Z"),
    userId: "citizen-1",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock default notification preferences
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        userId: "citizen-1",
        email: true,
        sms: false,
        push: true,
        inApp: true,
      }),
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("notifyCitizen", () => {
    it("should send task_verified notification with all channels enabled", async () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_verified",
        {
          verificationNotes: "Great work!",
          qualityScore: 5,
          completionTime: 4,
        }
      );

      // Verify in-app notification was created
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          userId: "citizen-1",
          issueId: "test-issue-1",
          type: "task_verified",
          title: "Issue Verified & Closed 🎉",
          status: "unread",
        })
      );

      // Verify email notification was logged
      expect(consoleSpy).toHaveBeenCalledWith(
        "Email notification would be sent:",
        expect.objectContaining({
          to: "citizen-1",
          subject: "Issue Verified and Closed - Quality Confirmed",
        })
      );

      // Verify push notification was logged
      expect(consoleSpy).toHaveBeenCalledWith(
        "Push notification would be sent:",
        expect.objectContaining({
          to: "citizen-1",
          title: "Issue Verified & Closed 🎉",
        })
      );

      // Verify analytics were logged
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          userId: "citizen-1",
          issueId: "test-issue-1",
          notificationType: "task_verified",
        })
      );

      consoleSpy.mockRestore();
    });

    it("should send task_completed notification", async () => {
      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_completed",
        {
          completionTime: 4,
        }
      );

      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          type: "task_completed",
          title: "Issue Resolved ✅",
          message: expect.stringContaining(
            "Great news! Your reported issue has been completed"
          ),
        })
      );
    });

    it("should send rework_in_progress notification", async () => {
      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "rework_in_progress"
      );

      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          type: "rework_in_progress",
          title: "Issue Update: Quality Improvement in Progress 🔧",
          message: expect.stringContaining("making improvements to ensure"),
        })
      );
    });

    it("should send task_rejected notification", async () => {
      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_rejected",
        {
          rejectionReason: "poor_quality",
        }
      );

      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          type: "task_rejected",
          title: "Issue Update: Work Being Redone 🔄",
          message: expect.stringContaining("ensuring the highest quality"),
        })
      );
    });

    it("should use default preferences when user preferences not found", async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => false,
      });

      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_verified"
      );

      // Should still create in-app notification with defaults
      expect(mockAddDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          userId: "citizen-1",
          type: "task_verified",
        })
      );
    });

    it("should handle notification preferences with only SMS enabled", async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({
          userId: "citizen-1",
          email: false,
          sms: true,
          push: false,
          inApp: false,
        }),
      });

      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_verified"
      );

      // Should only log SMS notification
      expect(consoleSpy).toHaveBeenCalledWith(
        "SMS notification would be sent:",
        expect.objectContaining({
          to: "citizen-1",
          message: expect.stringContaining("verified & closed"),
        })
      );

      // Should not create in-app notification
      expect(mockAddDoc).not.toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          userId: "citizen-1",
          type: "task_verified",
        })
      );

      consoleSpy.mockRestore();
    });

    it("should throw error for unknown notification type", async () => {
      await expect(
        CitizenNotificationService.notifyCitizen(
          mockIssue,
          "unknown_type" as any
        )
      ).rejects.toThrow("Unknown notification type: unknown_type");
    });
  });

  describe("getNotificationHistory", () => {
    it("should return notification history for a user", async () => {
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
        {
          id: "notif-2",
          userId: "citizen-1",
          issueId: "test-issue-2",
          type: "task_completed",
          title: "Issue Completed",
          message: "Your issue has been completed",
          status: "read",
          createdAt: new Date(),
        },
      ];

      mockGetDocs.mockResolvedValue({
        docs: mockNotifications.map((n) => ({
          id: n.id,
          data: () => ({ ...n, id: undefined }),
        })),
      });

      const history = await CitizenNotificationService.getNotificationHistory(
        "citizen-1"
      );

      expect(history).toEqual(mockNotifications);
      expect(mockQuery).toHaveBeenCalled();
      expect(mockWhere).toHaveBeenCalledWith("userId", "==", "citizen-1");
      expect(mockOrderBy).toHaveBeenCalledWith("createdAt", "desc");
      expect(mockLimit).toHaveBeenCalledWith(50);
    });

    it("should return notification history with custom limit", async () => {
      mockGetDocs.mockResolvedValue({
        docs: [],
      });

      await CitizenNotificationService.getNotificationHistory("citizen-1", 10);

      expect(mockLimit).toHaveBeenCalledWith(10);
    });

    it("should return empty array on error", async () => {
      mockGetDocs.mockRejectedValue(new Error("Database error"));

      const history = await CitizenNotificationService.getNotificationHistory(
        "citizen-1"
      );

      expect(history).toEqual([]);
    });
  });

  describe("markNotificationAsRead", () => {
    it("should mark notification as read", async () => {
      await CitizenNotificationService.markNotificationAsRead("notif-1");

      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          status: "read",
          readAt: expect.anything(),
        })
      );
    });

    it("should throw error on database failure", async () => {
      mockUpdateDoc.mockRejectedValue(new Error("Database error"));

      await expect(
        CitizenNotificationService.markNotificationAsRead("notif-1")
      ).rejects.toThrow("Database error");
    });
  });

  describe("getUnreadNotificationCount", () => {
    it("should return unread notification count", async () => {
      mockGetDocs.mockResolvedValue({
        size: 3,
      });

      const count = await CitizenNotificationService.getUnreadNotificationCount(
        "citizen-1"
      );

      expect(count).toBe(3);
      expect(mockWhere).toHaveBeenCalledWith("userId", "==", "citizen-1");
      expect(mockWhere).toHaveBeenCalledWith("status", "==", "unread");
    });

    it("should return 0 on error", async () => {
      mockGetDocs.mockRejectedValue(new Error("Database error"));

      const count = await CitizenNotificationService.getUnreadNotificationCount(
        "citizen-1"
      );

      expect(count).toBe(0);
    });
  });

  describe("template interpolation", () => {
    it("should interpolate template variables correctly", async () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_completed",
        {
          completionTime: 4,
        }
      );

      // Check SMS template interpolation
      expect(consoleSpy).toHaveBeenCalledWith(
        "SMS notification would be sent:",
        expect.objectContaining({
          message:
            "✅ Your civic issue 'Broken streetlight' has been resolved! Completed in 4h. Thank you for reporting!",
        })
      );

      consoleSpy.mockRestore();
    });

    it("should handle missing template variables gracefully", async () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      await CitizenNotificationService.notifyCitizen(
        mockIssue,
        "task_completed"
        // No metadata provided
      );

      // Should still work with default values
      expect(consoleSpy).toHaveBeenCalledWith(
        "SMS notification would be sent:",
        expect.objectContaining({
          message: expect.stringContaining("Broken streetlight"),
        })
      );

      consoleSpy.mockRestore();
    });
  });
});
