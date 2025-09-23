import { db } from "@/lib/firebase";
import {
  doc,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
  getDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { Issue, IssueStatus, WorkerProfile } from "@/lib/types";
import { CitizenNotificationService } from "@/lib/citizen-notification-service";

export interface VerificationDecision {
  taskId: string;
  decision: "approved" | "rejected" | "rework_requested";
  verifiedBy: string; // District Officer ID
  notes?: string;
  rejectionReason?: string;
  qualityScore?: number; // 1-5 rating
  timestamp: Date;
}

export interface CitizenNotification {
  id?: string;
  userId: string; // Citizen who reported the issue
  issueId: string;
  type:
    | "task_completed"
    | "task_verified"
    | "task_rejected"
    | "rework_in_progress";
  title: string;
  message: string;
  status: "unread" | "read";
  createdAt: Date;
  metadata?: {
    beforePhotos?: string[];
    afterPhotos?: string[];
    verificationNotes?: string;
    completionTime?: number; // in hours
  };
}

export interface WorkerNotification {
  id?: string;
  workerId: string;
  issueId: string;
  type: "task_approved" | "task_rejected" | "rework_requested";
  title: string;
  message: string;
  status: "unread" | "read";
  createdAt: Date;
  feedback?: string;
  rejectionReason?: string;
}

export class VerificationService {
  /**
   * Approve a completed task and notify the citizen
   */
  static async approveTask(
    taskId: string,
    verifiedBy: string,
    notes?: string,
    qualityScore?: number
  ): Promise<void> {
    try {
      // Update the issue status to "Verified"
      const issueRef = doc(db, "reports", taskId);
      const issueDoc = await getDoc(issueRef);

      if (!issueDoc.exists()) {
        throw new Error("Task not found");
      }

      const issue = issueDoc.data() as Issue;

      await updateDoc(issueRef, {
        status: "Verified" as IssueStatus,
        verifiedBy,
        verifiedAt: serverTimestamp(),
        verificationNotes: notes,
        qualityScore,
        updatedAt: serverTimestamp(),
      });

      // Record verification decision
      const verificationDecision: VerificationDecision = {
        taskId,
        decision: "approved",
        verifiedBy,
        notes,
        qualityScore,
        timestamp: new Date(),
      };

      await addDoc(collection(db, "verifications"), verificationDecision);

      // Notify the citizen using the notification service
      await CitizenNotificationService.notifyCitizen(issue, "task_verified", {
        verificationNotes: notes,
        qualityScore,
        completionTime:
          issue.completedAt && issue.assignedAt
            ? Math.round(
                (new Date(issue.completedAt).getTime() -
                  new Date(issue.assignedAt).getTime()) /
                  (1000 * 60 * 60)
              )
            : undefined,
      });

      // Notify the worker of approval
      if (issue.completedBy) {
        await this.notifyWorkerTaskApproved(issue, notes);
      }

      // Update worker performance metrics
      if (issue.completedBy) {
        await this.updateWorkerPerformance(
          issue.completedBy,
          "approved",
          qualityScore
        );
      }
    } catch (error) {
      console.error("Error approving task:", error);
      throw error;
    }
  }

  /**
   * Reject a completed task and reassign it
   */
  static async rejectTask(
    taskId: string,
    verifiedBy: string,
    rejectionReason: string,
    feedback: string
  ): Promise<void> {
    try {
      const issueRef = doc(db, "reports", taskId);
      const issueDoc = await getDoc(issueRef);

      if (!issueDoc.exists()) {
        throw new Error("Task not found");
      }

      const issue = issueDoc.data() as Issue;

      // Reset task to "Assigned" status for reassignment
      await updateDoc(issueRef, {
        status: "Assigned" as IssueStatus,
        verificationNotes: `Rejected: ${rejectionReason}. ${feedback}`,
        completedAt: null,
        completedBy: null,
        completionImages: null,
        completionNotes: null,
        updatedAt: serverTimestamp(),
      });

      // Record verification decision
      const verificationDecision: VerificationDecision = {
        taskId,
        decision: "rejected",
        verifiedBy,
        notes: feedback,
        rejectionReason,
        timestamp: new Date(),
      };

      await addDoc(collection(db, "verifications"), verificationDecision);

      // Notify the worker of rejection
      if (issue.assignedTo) {
        await this.notifyWorkerTaskRejected(issue, rejectionReason, feedback);
      }

      // Update worker performance metrics
      if (issue.completedBy) {
        await this.updateWorkerPerformance(issue.completedBy, "rejected");
      }
    } catch (error) {
      console.error("Error rejecting task:", error);
      throw error;
    }
  }

  /**
   * Request rework on a completed task
   */
  static async requestRework(
    taskId: string,
    verifiedBy: string,
    feedback: string
  ): Promise<void> {
    try {
      const issueRef = doc(db, "reports", taskId);
      const issueDoc = await getDoc(issueRef);

      if (!issueDoc.exists()) {
        throw new Error("Task not found");
      }

      const issue = issueDoc.data() as Issue;

      // Set task to "In Progress" for rework
      await updateDoc(issueRef, {
        status: "In Progress" as IssueStatus,
        verificationNotes: `Rework requested: ${feedback}`,
        updatedAt: serverTimestamp(),
      });

      // Record verification decision
      const verificationDecision: VerificationDecision = {
        taskId,
        decision: "rework_requested",
        verifiedBy,
        notes: feedback,
        timestamp: new Date(),
      };

      await addDoc(collection(db, "verifications"), verificationDecision);

      // Notify the worker of rework request
      if (issue.assignedTo) {
        await this.notifyWorkerReworkRequested(issue, feedback);
      }

      // Notify citizen of rework in progress
      await CitizenNotificationService.notifyCitizen(
        issue,
        "rework_in_progress"
      );
    } catch (error) {
      console.error("Error requesting rework:", error);
      throw error;
    }
  }

  /**
   * Notify worker that their completed task was approved
   */
  private static async notifyWorkerTaskApproved(
    issue: Issue,
    notes?: string
  ): Promise<void> {
    if (!issue.completedBy) return;

    const notification: WorkerNotification = {
      workerId: issue.completedBy,
      issueId: issue.id,
      type: "task_approved",
      title: "Task Approved",
      message: `Your completed work on "${issue.title}" has been approved. Great job!`,
      status: "unread",
      createdAt: new Date(),
      feedback: notes,
    };

    await addDoc(collection(db, "worker_notifications"), notification);
  }

  /**
   * Notify worker that their completed task was rejected
   */
  private static async notifyWorkerTaskRejected(
    issue: Issue,
    rejectionReason: string,
    feedback: string
  ): Promise<void> {
    if (!issue.assignedTo) return;

    const notification: WorkerNotification = {
      workerId: issue.assignedTo,
      issueId: issue.id,
      type: "task_rejected",
      title: "Task Rejected",
      message: `Your work on "${issue.title}" needs to be redone. Please review the feedback and complete the task again.`,
      status: "unread",
      createdAt: new Date(),
      rejectionReason,
      feedback,
    };

    await addDoc(collection(db, "worker_notifications"), notification);
  }

  /**
   * Notify worker that rework is requested on their task
   */
  private static async notifyWorkerReworkRequested(
    issue: Issue,
    feedback: string
  ): Promise<void> {
    if (!issue.assignedTo) return;

    const notification: WorkerNotification = {
      workerId: issue.assignedTo,
      issueId: issue.id,
      type: "rework_requested",
      title: "Rework Requested",
      message: `Please improve your work on "${issue.title}" based on the feedback provided.`,
      status: "unread",
      createdAt: new Date(),
      feedback,
    };

    await addDoc(collection(db, "worker_notifications"), notification);
  }

  /**
   * Update worker performance metrics based on verification outcome
   */
  private static async updateWorkerPerformance(
    workerId: string,
    outcome: "approved" | "rejected",
    qualityScore?: number
  ): Promise<void> {
    try {
      const workerRef = doc(db, "workers", workerId);
      const workerDoc = await getDoc(workerRef);

      if (!workerDoc.exists()) return;

      const worker = workerDoc.data() as WorkerProfile;

      // Calculate new performance metrics
      const totalTasks = worker.completedTasksCount + 1;
      const approvedTasks = outcome === "approved" ? 1 : 0;
      const currentApprovalRate =
        worker.completedTasksCount > 0
          ? (worker as any).approvalRate || 0.9 // Default if not set
          : 0;

      const newApprovalRate =
        (currentApprovalRate * worker.completedTasksCount + approvedTasks) /
        totalTasks;

      const updates: any = {
        approvalRate: newApprovalRate,
        lastActivity: serverTimestamp(),
      };

      if (qualityScore) {
        const currentQualityScore = (worker as any).averageQualityScore || 4.0;
        const newQualityScore =
          (currentQualityScore * worker.completedTasksCount + qualityScore) /
          totalTasks;
        updates.averageQualityScore = newQualityScore;
      }

      await updateDoc(workerRef, updates);
    } catch (error) {
      console.error("Error updating worker performance:", error);
    }
  }

  /**
   * Get verification history for a task
   */
  static async getVerificationHistory(
    taskId: string
  ): Promise<VerificationDecision[]> {
    try {
      const q = query(
        collection(db, "verifications"),
        where("taskId", "==", taskId)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (doc) => doc.data() as VerificationDecision
      );
    } catch (error) {
      console.error("Error getting verification history:", error);
      return [];
    }
  }

  /**
   * Get citizen notifications for a user
   */
  static async getCitizenNotifications(
    userId: string
  ): Promise<CitizenNotification[]> {
    try {
      const q = query(
        collection(db, "citizen_notifications"),
        where("userId", "==", userId)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          } as CitizenNotification)
      );
    } catch (error) {
      console.error("Error getting citizen notifications:", error);
      return [];
    }
  }

  /**
   * Get worker notifications for a worker
   */
  static async getWorkerNotifications(
    workerId: string
  ): Promise<WorkerNotification[]> {
    try {
      const q = query(
        collection(db, "worker_notifications"),
        where("workerId", "==", workerId)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          } as WorkerNotification)
      );
    } catch (error) {
      console.error("Error getting worker notifications:", error);
      return [];
    }
  }
}
