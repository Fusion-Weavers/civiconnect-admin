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
import { Issue } from "@/lib/types";

export interface CitizenNotificationTemplate {
  type:
    | "task_completed"
    | "task_verified"
    | "task_rejected"
    | "rework_in_progress";
  title: string;
  message: string;
  emailSubject?: string;
  emailTemplate?: string;
  smsTemplate?: string;
}

export interface NotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
}

export class CitizenNotificationService {
  private static templates: Record<string, CitizenNotificationTemplate> = {
    task_completed: {
      type: "task_completed",
      title: "Issue Resolved ✅",
      message:
        "Great news! Your reported issue has been completed and verified. Thank you for helping improve our community!",
      emailSubject: "Your Civic Issue Has Been Resolved",
      emailTemplate: `
        <h2>Issue Resolved Successfully</h2>
        <p>Dear Resident,</p>
        <p>We're pleased to inform you that your reported issue has been completed and verified by our team.</p>
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>Issue Details:</h3>
          <p><strong>Title:</strong> {{title}}</p>
          <p><strong>Location:</strong> {{location}}</p>
          <p><strong>Completed:</strong> {{completionDate}}</p>
          <p><strong>Resolution Time:</strong> {{completionTime}}</p>
        </div>
        {{#if verificationNotes}}
        <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h4>Quality Verification Notes:</h4>
          <p>{{verificationNotes}}</p>
        </div>
        {{/if}}
        <p>Thank you for being an active member of our community and helping us maintain our city!</p>
        <p>Best regards,<br>Your Civic Services Team</p>
      `,
      smsTemplate:
        "✅ Your civic issue '{{title}}' has been resolved! Completed in {{completionTime}}. Thank you for reporting!",
    },
    task_verified: {
      type: "task_verified",
      title: "Issue Verified & Closed 🎉",
      message:
        "Your issue has been completed, verified for quality, and officially closed. Thank you for your patience!",
      emailSubject: "Issue Verified and Closed - Quality Confirmed",
      emailTemplate: `
        <h2>Issue Verified and Closed</h2>
        <p>Dear Resident,</p>
        <p>Your reported issue has been completed and has passed our quality verification process.</p>
        <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>✅ Quality Verification Complete</h3>
          <p>Our district officer has reviewed and approved the completed work.</p>
          {{#if qualityScore}}
          <p><strong>Quality Rating:</strong> {{qualityScore}}/5 stars</p>
          {{/if}}
        </div>
        <p>This issue is now officially closed. If you notice any problems with the resolution, please don't hesitate to report a new issue.</p>
        <p>Thank you for helping keep our community in great shape!</p>
      `,
      smsTemplate:
        "🎉 Issue '{{title}}' verified & closed! Quality approved. Thanks for reporting!",
    },
    rework_in_progress: {
      type: "rework_in_progress",
      title: "Issue Update: Quality Improvement in Progress 🔧",
      message:
        "We're making improvements to ensure the highest quality resolution of your issue. Thank you for your patience!",
      emailSubject: "Issue Update - Quality Improvement in Progress",
      emailTemplate: `
        <h2>Quality Improvement in Progress</h2>
        <p>Dear Resident,</p>
        <p>We want to keep you informed about the progress on your reported issue.</p>
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>🔧 Quality Improvement</h3>
          <p>Our team is currently making improvements to ensure the work meets our high standards.</p>
          <p>We appreciate your patience as we ensure the best possible resolution.</p>
        </div>
        <p>We'll notify you as soon as the improved work is completed and verified.</p>
        <p>Thank you for your understanding and for helping us maintain quality standards!</p>
      `,
      smsTemplate:
        "🔧 Update: We're improving the work on '{{title}}' to ensure quality. Will notify when complete!",
    },
    task_rejected: {
      type: "task_rejected",
      title: "Issue Update: Work Being Redone 🔄",
      message:
        "We're ensuring the highest quality resolution for your issue. The work is being redone to meet our standards.",
      emailSubject: "Issue Update - Work Being Redone for Quality",
      emailTemplate: `
        <h2>Work Being Redone for Quality</h2>
        <p>Dear Resident,</p>
        <p>We want to update you on the status of your reported issue.</p>
        <div style="background: #f8d7da; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>🔄 Quality Assurance</h3>
          <p>After review, we've determined that the work needs to be redone to meet our quality standards.</p>
          <p>A new worker has been assigned to ensure proper resolution.</p>
        </div>
        <p>We apologize for any inconvenience and appreciate your patience as we ensure the best outcome.</p>
        <p>You'll receive another notification once the work is completed and verified.</p>
      `,
      smsTemplate:
        "🔄 Update: Work on '{{title}}' being redone for quality. New worker assigned. Will update soon!",
    },
  };

  /**
   * Send notification to citizen about task completion/verification
   */
  static async notifyCitizen(
    issue: Issue,
    notificationType:
      | "task_completed"
      | "task_verified"
      | "task_rejected"
      | "rework_in_progress",
    metadata?: {
      verificationNotes?: string;
      qualityScore?: number;
      completionTime?: number;
      rejectionReason?: string;
    }
  ): Promise<void> {
    try {
      const template = this.templates[notificationType];
      if (!template) {
        throw new Error(`Unknown notification type: ${notificationType}`);
      }

      // Get user preferences
      const preferences = await this.getUserNotificationPreferences(
        issue.userId
      );

      // Create in-app notification
      if (preferences.inApp) {
        await this.createInAppNotification(issue, template, metadata);
      }

      // Send email notification
      if (preferences.email) {
        await this.sendEmailNotification(issue, template, metadata);
      }

      // Send SMS notification
      if (preferences.sms) {
        await this.sendSMSNotification(issue, template, metadata);
      }

      // Send push notification
      if (preferences.push) {
        await this.sendPushNotification(issue, template, metadata);
      }

      // Log notification activity
      await this.logNotificationActivity(
        issue.userId,
        issue.id,
        notificationType,
        metadata
      );
    } catch (error) {
      console.error("Error sending citizen notification:", error);
      throw error;
    }
  }

  /**
   * Create in-app notification
   */
  private static async createInAppNotification(
    issue: Issue,
    template: CitizenNotificationTemplate,
    metadata?: any
  ): Promise<void> {
    const completionTime = metadata?.completionTime
      ? `${metadata.completionTime} hours`
      : "within expected timeframe";

    const notification = {
      userId: issue.userId,
      issueId: issue.id,
      type: template.type,
      title: template.title,
      message: this.interpolateTemplate(template.message, {
        title: issue.title,
        location: issue.location.address,
        completionTime,
        ...metadata,
      }),
      status: "unread",
      createdAt: serverTimestamp(),
      metadata: {
        beforePhotos: issue.images,
        afterPhotos: issue.completionImages,
        verificationNotes: metadata?.verificationNotes,
        completionTime: metadata?.completionTime,
        qualityScore: metadata?.qualityScore,
      },
    };

    await addDoc(collection(db, "citizen_notifications"), notification);
  }

  /**
   * Send email notification (placeholder - would integrate with email service)
   */
  private static async sendEmailNotification(
    issue: Issue,
    template: CitizenNotificationTemplate,
    metadata?: any
  ): Promise<void> {
    // In a real implementation, this would integrate with an email service like SendGrid, AWS SES, etc.
    console.log("Email notification would be sent:", {
      to: issue.userId, // Would need to get actual email from user profile
      subject: template.emailSubject,
      template: template.emailTemplate,
      data: {
        title: issue.title,
        location: issue.location.address,
        completionDate: issue.completedAt
          ? new Date(issue.completedAt).toLocaleDateString()
          : "Recently",
        completionTime: metadata?.completionTime
          ? `${metadata.completionTime} hours`
          : "within expected timeframe",
        verificationNotes: metadata?.verificationNotes,
        qualityScore: metadata?.qualityScore,
      },
    });

    // Log email attempt
    await addDoc(collection(db, "notification_logs"), {
      userId: issue.userId,
      issueId: issue.id,
      type: "email",
      template: template.type,
      status: "sent",
      timestamp: serverTimestamp(),
    });
  }

  /**
   * Send SMS notification (placeholder - would integrate with SMS service)
   */
  private static async sendSMSNotification(
    issue: Issue,
    template: CitizenNotificationTemplate,
    metadata?: any
  ): Promise<void> {
    // In a real implementation, this would integrate with an SMS service like Twilio
    const message = this.interpolateTemplate(
      template.smsTemplate || template.message,
      {
        title: issue.title,
        completionTime: metadata?.completionTime
          ? `${metadata.completionTime}h`
          : "on time",
      }
    );

    console.log("SMS notification would be sent:", {
      to: issue.userId, // Would need to get actual phone from user profile
      message: message,
    });

    // Log SMS attempt
    await addDoc(collection(db, "notification_logs"), {
      userId: issue.userId,
      issueId: issue.id,
      type: "sms",
      template: template.type,
      status: "sent",
      timestamp: serverTimestamp(),
    });
  }

  /**
   * Send push notification (placeholder - would integrate with push service)
   */
  private static async sendPushNotification(
    issue: Issue,
    template: CitizenNotificationTemplate,
    metadata?: any
  ): Promise<void> {
    // In a real implementation, this would integrate with Firebase Cloud Messaging or similar
    console.log("Push notification would be sent:", {
      to: issue.userId,
      title: template.title,
      body: template.message,
      data: {
        issueId: issue.id,
        type: template.type,
      },
    });

    // Log push attempt
    await addDoc(collection(db, "notification_logs"), {
      userId: issue.userId,
      issueId: issue.id,
      type: "push",
      template: template.type,
      status: "sent",
      timestamp: serverTimestamp(),
    });
  }

  /**
   * Get user notification preferences
   */
  private static async getUserNotificationPreferences(
    userId: string
  ): Promise<NotificationPreferences> {
    try {
      const prefsDoc = await getDoc(
        doc(db, "user_notification_preferences", userId)
      );

      if (prefsDoc.exists()) {
        return prefsDoc.data() as NotificationPreferences;
      }

      // Default preferences if none set
      return {
        userId,
        email: true,
        sms: false,
        push: true,
        inApp: true,
      };
    } catch (error) {
      console.error("Error getting notification preferences:", error);
      // Return defaults on error
      return {
        userId,
        email: true,
        sms: false,
        push: true,
        inApp: true,
      };
    }
  }

  /**
   * Log notification activity for analytics
   */
  private static async logNotificationActivity(
    userId: string,
    issueId: string,
    type: string,
    metadata?: any
  ): Promise<void> {
    await addDoc(collection(db, "notification_analytics"), {
      userId,
      issueId,
      notificationType: type,
      timestamp: serverTimestamp(),
      metadata,
    });
  }

  /**
   * Simple template interpolation
   */
  private static interpolateTemplate(
    template: string,
    data: Record<string, any>
  ): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return data[key] || match;
    });
  }

  /**
   * Get notification history for a user
   */
  static async getNotificationHistory(
    userId: string,
    limitCount: number = 50
  ): Promise<any[]> {
    try {
      const q = query(
        collection(db, "citizen_notifications"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error("Error getting notification history:", error);
      return [];
    }
  }

  /**
   * Mark notification as read
   */
  static async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, "citizen_notifications", notificationId), {
        status: "read",
        readAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  }

  /**
   * Get unread notification count for a user
   */
  static async getUnreadNotificationCount(userId: string): Promise<number> {
    try {
      const q = query(
        collection(db, "citizen_notifications"),
        where("userId", "==", userId),
        where("status", "==", "unread")
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error("Error getting unread notification count:", error);
      return 0;
    }
  }
}
