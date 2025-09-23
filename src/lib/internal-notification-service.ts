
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
  orderBy,
  limit,
} from "firebase/firestore";
import { Issue, UserRole, WorkerProfile } from "@/lib/types";

// Define notification templates for internal users (District Officers, Workers)
export interface InternalNotificationTemplate {
  type:
    | "new_issue_assigned"
    | "issue_completed_for_verification"
    | "high_priority_issue"
    | "issue_rework_required"
    | "worker_message_received";
  title: string;
  message: string;
  emailSubject?: string;
  smsTemplate?: string;
}

// Define notification preferences for internal users
export interface InternalNotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
}

export class InternalNotificationService {
  private static templates: Record<string, InternalNotificationTemplate> = {
    new_issue_assigned: {
      type: "new_issue_assigned",
      title: "New Task Assigned  assegned  Assigned 📍",
      message: "You have a new issue assigned to you: '{{title}}'. Please review the details and proceed.",
      smsTemplate: "New task: {{title}}. Location: {{location}}. Priority: {{priority}}.",
    },
    issue_completed_for_verification: {
      type: "issue_completed_for_verification",
      title: "Task Ready for Verification ✅",
      message: "Worker {{workerName}} has marked issue '{{title}}' as complete. Please verify the work.",
      smsTemplate: "Verification needed: '{{title}}' completed by {{workerName}}.",
    },
    high_priority_issue: {
      type: "high_priority_issue",
      title: "High Priority Alert 🚨",
      message: "A new high-priority issue '{{title}}' has been reported in your district. Immediate attention may be required.",
      smsTemplate: "URGENT: High priority issue '{{title}}' in your district.",
    },
    issue_rework_required: {
        type: "issue_rework_required",
        title: "Rework Required on Task 🔄",
        message: "Your work on issue '{{title}}' has been reviewed and requires rework. Please see notes for details.",
        smsTemplate: "Rework required for task '{{title}}'. Check your dashboard for details.",
    },
  };

  /**
   * Send notification to an internal user (worker or officer)
   */
  static async notifyUser(
    recipientId: string,
    notificationType: InternalNotificationTemplate["type"],
    issue: Issue,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      const template = this.templates[notificationType];
      if (!template) {
        throw new Error(`Unknown internal notification type: ${notificationType}`);
      }

      const preferences = await this.getUserNotificationPreferences(recipientId);

      if (preferences.inApp) {
        await this.createInAppNotification(recipientId, issue, template, metadata);
      }
      
      // For high-priority issues, escalate to SMS if enabled
      if (preferences.sms && notificationType === 'high_priority_issue') {
        await this.sendSMSNotification(recipientId, issue, template, metadata);
      }

      // Add other channels like email or push as needed, similar to CitizenNotificationService
      
    } catch (error) {
      console.error("Error sending internal notification:", error);
    }
  }

  /**
   * Create an in-app notification for an internal user
   */
  private static async createInAppNotification(
    recipientId: string,
    issue: Issue,
    template: InternalNotificationTemplate,
    metadata?: Record<string, any>
  ): Promise<void> {
    const message = this.interpolateTemplate(template.message, {
      title: issue.title,
      ...metadata,
    });

    await addDoc(collection(db, "internal_notifications"), {
      recipientId,
      issueId: issue.id,
      type: template.type,
      title: template.title,
      message,
      status: "unread",
      createdAt: serverTimestamp(),
      metadata: {
        districtId: issue.districtId,
        priority: issue.priority,
        ...metadata,
      },
    });
  }

  /**
   * Send SMS (placeholder)
   */
  private static async sendSMSNotification(
    recipientId: string,
    issue: Issue,
    template: InternalNotificationTemplate,
    metadata?: Record<string, any>
  ): Promise<void> {
    const message = this.interpolateTemplate(template.smsTemplate || template.message, {
        title: issue.title,
        location: issue.location.address,
        priority: issue.priority,
        ...metadata
    });
    console.log(`SMS to ${recipientId}: ${message}`);
    // Placeholder for actual SMS sending logic
  }

  /**
   * Get user notification preferences
   */
  private static async getUserNotificationPreferences(
    userId: string
  ): Promise<InternalNotificationPreferences> {
    const prefsDoc = await getDoc(doc(db, "user_notification_preferences", userId));
    if (prefsDoc.exists()) {
      return prefsDoc.data() as InternalNotificationPreferences;
    }
    // Default preferences
    return {
      userId,
      email: false,
      sms: true, // Default to true for important alerts for internal users
      push: true,
      inApp: true,
    };
  }
  
  /**
   * Simple template interpolation
   */
  private static interpolateTemplate(
    template: string,
    data: Record<string, any>
  ): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
      return data[key] || "";
    });
  }
}
