import {
    collection,
    doc,
    getDocs,
    getDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    updateDoc,
    addDoc,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { Issue, WorkerProfile, District, IssuePriority } from "./types";

// Activity types for the recent activity feed
export type ActivityType =
    | "task_completed"
    | "issue_reported"
    | "task_assigned"
    | "task_verified"
    | "worker_status_change";

export type RecentActivity = {
    id: string;
    type: ActivityType;
    title: string;
    description: string;
    timestamp: Date;
    issueId?: string;
    workerId?: string;
    workerName?: string;
    workerAvatar?: string;
    location?: string;
    priority?: "Low" | "Medium" | "High" | "Critical";
};

export type DistrictMetrics = {
    totalWorkers: number;
    availableWorkers: number;
    activeIssues: number;
    completionRate: number;
    pendingVerification: number;
    completedToday: number;
    trend: "up" | "down" | "stable";
};

export class DistrictDataService {
    private static districtId: string | null = null;

    static setDistrictId(districtId: string) {
        this.districtId = districtId;
    }

    // Helper function to safely convert various date formats to Date objects
    private static safeToDate(dateValue: any): Date {
        if (!dateValue) {
            return new Date();
        }

        // If it's already a Date object
        if (dateValue instanceof Date) {
            return dateValue;
        }

        // If it's a Firestore Timestamp
        if (dateValue && typeof dateValue.toDate === 'function') {
            return dateValue.toDate();
        }

        // If it's a string or number, try to parse it
        if (typeof dateValue === 'string' || typeof dateValue === 'number') {
            const parsed = new Date(dateValue);
            return isNaN(parsed.getTime()) ? new Date() : parsed;
        }

        // Fallback
        return new Date();
    }

    // Helper function to map Firebase report data to Issue interface
    private static mapReportToIssue(doc: any): Issue {
        const data = doc.data();

        // Handle the category structure from Firebase (nested object vs string)
        let category: string;
        if (typeof data.category === 'object' && data.category?.main) {
            category = data.category.main;
        } else if (typeof data.category === 'string') {
            category = data.category;
        } else {
            category = 'Other';
        }

        // Handle description from various possible locations
        let description = '';
        if (data.description) {
            description = data.description;
        } else if (data.comments && data.comments.description) {
            description = data.comments.description;
        } else {
            description = 'No description available';
        }

        // Handle createdAt from various possible locations
        let createdAt: Date;
        if (data.createdAt) {
            createdAt = this.safeToDate(data.createdAt);
        } else if (data.comments && data.comments.createdAt) {
            createdAt = this.safeToDate(data.comments.createdAt);
        } else {
            createdAt = new Date();
        }

        // Map Firebase report structure to Issue interface
        return {
            id: doc.id,
            title: data.title || description.substring(0, 50) + '...' || 'Untitled Report',
            description: description,
            category: category,
            status: data.status || 'Reported',
            priority: data.priority || 'Medium',
            location: {
                address: data.location?.address || data.address || 'Unknown location',
                lat: data.location?.lat || data.lat || 0,
                lng: data.location?.lng || data.lng || 0,
                districtId: data.districtId || data.location?.districtId || '',
            },
            images: data.images || [],
            districtId: data.districtId || '',
            assignedTo: data.assignedTo,
            assignedBy: data.assignedBy,
            completedBy: data.completedBy,
            verifiedBy: data.verifiedBy,
            completionImages: data.completionImages,
            completionNotes: data.completionNotes,
            verificationNotes: data.verificationNotes,
            createdAt: createdAt,
            updatedAt: this.safeToDate(data.updatedAt) || createdAt,
            assignedAt: data.assignedAt ? this.safeToDate(data.assignedAt) : undefined,
            completedAt: data.completedAt ? this.safeToDate(data.completedAt) : undefined,
            verifiedAt: data.verifiedAt ? this.safeToDate(data.verifiedAt) : undefined,
            userId: data.userId || data.reporterId || '',
            eventLog: data.eventLog || [],
            internalNotes: data.internalNotes || [],
        } as Issue;
    }

    // Get district information
    static async getDistrictInfo(districtId: string): Promise<District | null> {
        try {
            const districtRef = doc(db, "districts", districtId);
            const districtSnap = await getDoc(districtRef);

            if (districtSnap.exists()) {
                const data = districtSnap.data();
                return {
                    ...data,
                    id: districtSnap.id,
                    createdAt: this.safeToDate(data.createdAt),
                    updatedAt: this.safeToDate(data.updatedAt),
                    lastActivity: this.safeToDate(data.lastActivity),
                } as District;
            }
            return null;
        } catch (error) {
            console.error("Error fetching district info:", error);
            return null;
        }
    }

    // Get workers for a district
    static async getDistrictWorkers(districtId: string): Promise<WorkerProfile[]> {
        try {
            const workersQuery = query(
                collection(db, "workers"),
                where("districtId", "==", districtId)
            );

            const workersSnap = await getDocs(workersQuery);

            return workersSnap.docs.map(doc => {
                const data = doc.data();
                return {
                    ...data,
                    employeeId: doc.id,
                    createdAt: this.safeToDate(data.createdAt),
                    lastActivity: this.safeToDate(data.lastActivity),
                } as WorkerProfile;
            });
        } catch (error) {
            console.error("Error fetching district workers:", error);
            return [];
        }
    }

    // Get issues for a district (stored in "reports" collection)
    static async getDistrictIssues(districtId: string, statusFilter?: string): Promise<Issue[]> {
        try {
            const filteredReports: any[] = [];

            // Strategy 1: Quick query for reports that already have districtId set
            let districtQuery = query(
                collection(db, "reports"),
                where("districtId", "==", districtId),
                orderBy("createdAt", "desc"),
                limit(50)
            );

            if (statusFilter) {
                districtQuery = query(
                    collection(db, "reports"),
                    where("districtId", "==", districtId),
                    where("status", "==", statusFilter),
                    orderBy("createdAt", "desc"),
                    limit(50)
                );
            }

            const districtReportsSnap = await getDocs(districtQuery);
            districtReportsSnap.docs.forEach(doc => {
                filteredReports.push({ ...doc.data(), id: doc.id });
            });

            // Strategy 2: Quick query for location-based filtering using compound queries
            // First, try to get reports by state (if we can determine it from districtId)
            const stateId = this.getStateFromDistrictId(districtId);
            if (stateId) {
                let stateQuery = query(
                    collection(db, "reports"),
                    where("stateId", "==", stateId),
                    orderBy("createdAt", "desc"),
                    limit(30)
                );

                if (statusFilter) {
                    stateQuery = query(
                        collection(db, "reports"),
                        where("stateId", "==", stateId),
                        where("status", "==", statusFilter),
                        orderBy("createdAt", "desc"),
                        limit(30)
                    );
                }

                const stateReportsSnap = await getDocs(stateQuery);
                stateReportsSnap.docs.forEach(doc => {
                    const report: any = { ...doc.data(), id: doc.id };
                    // Only add if not already included and needs district-level filtering
                    if (!report.districtId && !filteredReports.some((r: any) => r.id === report.id)) {
                        filteredReports.push(report);
                    }
                });
            }

            // Strategy 3: Quick address-based queries for common patterns
            const addressPatterns = this.getAddressPatternsForDistrict(districtId);
            for (const pattern of addressPatterns) {
                let addressQuery = query(
                    collection(db, "reports"),
                    where("location.address", ">=", pattern),
                    where("location.address", "<", pattern + "\uf8ff"),
                    orderBy("location.address"),
                    orderBy("createdAt", "desc"),
                    limit(20)
                );

                try {
                    const addressReportsSnap = await getDocs(addressQuery);
                    addressReportsSnap.docs.forEach(doc => {
                        const report = { ...doc.data(), id: doc.id };
                        if (!filteredReports.some((r: any) => r.id === report.id)) {
                            filteredReports.push(report);
                        }
                    });
                } catch (error) {
                    console.warn(`Address query failed for pattern ${pattern}:`, error);
                }
            }

            // Strategy 4: Fallback - location-based filtering for unassigned reports (limited set)
            if (filteredReports.length < 10) {
                await this.addLocationBasedReports(districtId, filteredReports, statusFilter);
            }

            // Remove duplicates and sort by date
            const uniqueReports = Array.from(
                new Map(filteredReports.map((report: any) => [report.id, report])).values()
            ).sort((a: any, b: any) => {
                const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                return dateB.getTime() - dateA.getTime();
            });

            // Convert to Issues and return
            return uniqueReports.map((report: any) => this.mapFirebaseReportToIssue(report));
        } catch (error) {
            console.error("Error fetching district issues:", error);
            return [];
        }
    }

    // Helper method to get state from district ID
    private static getStateFromDistrictId(districtId: string): string | null {
        if (districtId.startsWith('WB_')) return 'WB';
        // Add other state mappings as needed
        return null;
    }

    // Helper method to get address patterns for quick filtering
    private static getAddressPatternsForDistrict(districtId: string): string[] {
        const patterns: string[] = [];

        switch (districtId) {
            case 'WB_kolkata':
                patterns.push('Kolkata', 'kolkata', 'Calcutta', 'calcutta');
                break;
            case 'WB_howrah':
                patterns.push('Howrah', 'howrah');
                break;
            case 'WB_darjeeling':
                patterns.push('Darjeeling', 'darjeeling');
                break;
            // Add more district patterns
        }

        return patterns;
    }

    // Fallback method for location-based filtering (limited scope)
    private static async addLocationBasedReports(
        districtId: string,
        existingReports: any[],
        statusFilter?: string
    ): Promise<void> {
        try {
            const { LocationRoutingService } = await import('./location-routing-service');
            const locationService = new LocationRoutingService();

            // Get a limited set of recent reports without district assignment
            let fallbackQuery = query(
                collection(db, "reports"),
                where("districtId", "==", null),
                orderBy("createdAt", "desc"),
                limit(20)
            );

            if (statusFilter) {
                fallbackQuery = query(
                    collection(db, "reports"),
                    where("districtId", "==", null),
                    where("status", "==", statusFilter),
                    orderBy("createdAt", "desc"),
                    limit(20)
                );
            }

            const fallbackSnap = await getDocs(fallbackQuery);

            for (const docSnapshot of fallbackSnap.docs) {
                const report = docSnapshot.data();
                const reportId = docSnapshot.id;

                if (report.location?.address || (report.location?.lat && report.location?.lng)) {
                    try {
                        const locationInfo = {
                            address: report.location.address || '',
                            lat: report.location.lat || 0,
                            lng: report.location.lng || 0
                        };

                        const routeResult = await locationService.routeLocation(locationInfo);

                        if (routeResult.districtId === districtId) {
                            existingReports.push({ ...report, id: reportId });

                            // Update the report with district assignment for future queries
                            try {
                                const reportRef = doc(db, "reports", reportId);
                                await updateDoc(reportRef, {
                                    districtId: routeResult.districtId,
                                    stateId: routeResult.stateId
                                });
                            } catch (updateError) {
                                console.warn('Could not update report with location data:', updateError);
                            }
                        }
                    } catch (locationError) {
                        console.warn('Error processing location for report:', locationError);
                    }
                }
            }
        } catch (error) {
            console.warn('Fallback location filtering failed:', error);
        }
    }

    // Helper method to map Firebase report directly to Issue
    private static mapFirebaseReportToIssue(report: any): Issue {
        return {
            id: report.id || 'unknown',
            title: report.title || report.category?.main || 'Untitled Report',
            description: report.description || 'No description available',
            category: report.category?.main || 'General',
            status: report.status || 'Reported',
            priority: this.determinePriorityFromReport(report),
            location: {
                address: report.location?.address || 'Unknown location',
                lat: report.location?.lat || 0,
                lng: report.location?.lng || 0,
                districtId: report.districtId || report.location?.districtId || '',
                isAnonymized: report.location?.isAnonymized || false
            },
            images: report.attachments || report.images || [],
            stateId: report.stateId,
            routingConfidence: report.routingConfidence,
            routingMethod: report.routingMethod,
            districtId: report.districtId || report.location?.districtId || '',
            assignedTo: report.assignedTo,
            assignedBy: report.assignedBy,
            completedBy: report.completedBy,
            verifiedBy: report.verifiedBy,
            completionImages: report.completionImages || [],
            completionNotes: report.completionNotes,
            verificationNotes: report.verificationNotes,
            createdAt: this.safeToDate(report.createdAt),
            assignedAt: this.safeToDate(report.assignedAt),
            completedAt: this.safeToDate(report.completedAt),
            verifiedAt: this.safeToDate(report.verifiedAt),
            updatedAt: this.safeToDate(report.updatedAt),
            userId: report.reporterId || report.userId || 'anonymous',
            departmentId: report.departmentId,
            eventLog: report.eventLog || [],
            internalNotes: report.internalNotes || []
        };
    }

    // Helper method to determine priority from report data
    private static determinePriorityFromReport(report: any): IssuePriority {
        // Check if priority is explicitly set
        if (report.priority && ['Low', 'Medium', 'High', 'Critical'].includes(report.priority)) {
            return report.priority as IssuePriority;
        }

        // Determine priority based on category or other factors
        const category = report.category?.main?.toLowerCase() || '';

        if (category.includes('emergency') || category.includes('safety') || category.includes('urgent')) {
            return 'Critical';
        } else if (category.includes('utility') || category.includes('infrastructure')) {
            return 'High';
        } else if (category.includes('maintenance') || category.includes('repair')) {
            return 'Medium';
        } else {
            return 'Low';
        }
    }

    // Extract pincode from address
    private static extractPincode(address: string): string | undefined {
        if (!address) return undefined;
        const pincodeMatch = address.match(/\b(\d{6})\b/);
        return pincodeMatch ? pincodeMatch[1] : undefined;
    }

    // Utility method to update all reports with district IDs based on location
    static async updateReportsWithLocationData(): Promise<void> {
        try {
            console.log("Starting location-based district ID update for all reports...");

            const { LocationRoutingService } = await import('./location-routing-service');
            const locationService = new LocationRoutingService();

            // Get all reports without districtId
            const reportsQuery = query(
                collection(db, "reports"),
                orderBy("createdAt", "desc")
            );

            const reportsSnap = await getDocs(reportsQuery);
            let updatedCount = 0;
            let totalCount = 0;

            for (const docSnapshot of reportsSnap.docs) {
                const report = docSnapshot.data();
                const reportId = docSnapshot.id;
                totalCount++;

                // Skip if already has districtId
                if (report.districtId) {
                    continue;
                }

                // Process reports with location data
                if (report.location?.address || (report.location?.lat && report.location?.lng)) {
                    try {
                        const locationInfo = {
                            address: report.location.address || '',
                            lat: report.location.lat || 0,
                            lng: report.location.lng || 0
                        };

                        const routeResult = await locationService.routeLocation(locationInfo);

                        if (routeResult.districtId) {
                            const reportRef = doc(db, "reports", reportId);
                            await updateDoc(reportRef, {
                                districtId: routeResult.districtId,
                                stateId: routeResult.stateId,
                                routingConfidence: routeResult.confidence,
                                routingMethod: routeResult.method
                            });

                            updatedCount++;
                            console.log(`Updated report ${reportId} with district: ${routeResult.districtId}`);
                        }
                    } catch (locationError) {
                        console.warn(`Error processing location for report ${reportId}:`, locationError);
                    }
                }

                // Add a small delay to avoid overwhelming Firebase
                if (totalCount % 10 === 0) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            }

            console.log(`Location update complete. Updated ${updatedCount} out of ${totalCount} reports.`);
        } catch (error) {
            console.error("Error updating reports with location data:", error);
        }
    }

    // Get priority issues (High and Critical priority) from reports collection
    static async getPriorityIssues(districtId: string): Promise<Issue[]> {
        try {
            // Use the same location-based filtering as getDistrictIssues
            const allIssues = await this.getDistrictIssues(districtId);

            // Filter for high priority and active status
            return allIssues
                .filter(issue => {
                    const isHighPriority = ['High', 'Critical'].includes(issue.priority);
                    const isActiveStatus = ['Reported', 'Assigned', 'In Progress'].includes(issue.status);
                    return isHighPriority && isActiveStatus;
                })
                .slice(0, 10); // Limit to 10 priority issues
        } catch (error) {
            console.error("Error fetching priority issues:", error);
            return [];
        }
    }

    // Get district metrics
    static async getDistrictMetrics(districtId: string): Promise<DistrictMetrics> {
        try {
            // Get workers
            const workers = await this.getDistrictWorkers(districtId);
            const availableWorkers = workers.filter(w => w.currentStatus === "available").length;

            // Get active issues
            const activeIssues = await this.getDistrictIssues(districtId);
            const activeIssuesCount = activeIssues.filter(issue =>
                ["Reported", "Assigned", "In Progress"].includes(issue.status)
            ).length;

            // Get completed issues for completion rate
            const completedIssues = activeIssues.filter(issue =>
                ["Completed", "Verified", "Closed"].includes(issue.status)
            ).length;

            // Get pending verification
            const pendingVerification = activeIssues.filter(issue =>
                issue.status === "Completed"
            ).length;

            // Get completed today
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const completedToday = activeIssues.filter(issue => {
                const completedAt = issue.completedAt;
                return completedAt && completedAt >= today;
            }).length;

            // Calculate completion rate
            const totalIssues = activeIssues.length;
            const completionRate = totalIssues > 0 ? (completedIssues / totalIssues) * 100 : 0;

            return {
                totalWorkers: workers.length,
                availableWorkers,
                activeIssues: activeIssuesCount,
                completionRate: Math.round(completionRate * 10) / 10,
                pendingVerification,
                completedToday,
                trend: completionRate > 75 ? "up" : completionRate > 50 ? "stable" : "down"
            };
        } catch (error) {
            console.error("Error calculating district metrics:", error);
            return {
                totalWorkers: 0,
                availableWorkers: 0,
                activeIssues: 0,
                completionRate: 0,
                pendingVerification: 0,
                completedToday: 0,
                trend: "stable"
            };
        }
    }

    // Get recent activity for a district (from reports collection)
    static async getRecentActivity(districtId: string, limitCount: number = 20): Promise<RecentActivity[]> {
        try {
            // Get recent reports - use flexible querying since districtId might not be set
            const recentIssuesQuery = query(
                collection(db, "reports"),
                orderBy("updatedAt", "desc"),
                limit(limitCount * 2) // Get more to filter client-side
            );

            const issuesSnap = await getDocs(recentIssuesQuery);
            const activities: RecentActivity[] = [];

            for (const issueDoc of issuesSnap.docs) {
                const issue = this.mapReportToIssue(issueDoc);

                // Only include activities for this district
                const belongsToDistrict =
                    issue.districtId === districtId ||
                    issue.location?.districtId === districtId;

                if (!belongsToDistrict) continue;

                // Add activity based on issue status and timestamps
                if (issue.status === "Reported") {
                    activities.push({
                        id: `issue-reported-${issue.id}`,
                        type: "issue_reported",
                        title: "New issue reported",
                        description: issue.title,
                        timestamp: issue.createdAt,
                        issueId: issue.id,
                        location: issue.location.address,
                        priority: issue.priority,
                    });
                }

                if (issue.status === "Assigned" && issue.assignedAt) {
                    // Get worker name if available
                    let workerName = "Unknown Worker";
                    let workerId: string | undefined;

                    if (issue.assignedTo) {
                        // Handle both string and object assignment types
                        if (typeof issue.assignedTo === "string") {
                            workerId = issue.assignedTo;
                        } else if (typeof issue.assignedTo === "object" && issue.assignedTo.workerId) {
                            workerId = issue.assignedTo.workerId;
                        }

                        if (workerId) {
                            try {
                                const workerDoc = await getDoc(doc(db, "workers", workerId));
                                if (workerDoc.exists()) {
                                    workerName = workerDoc.data().name || "Unknown Worker";
                                }
                            } catch (error) {
                                console.error("Error fetching worker name:", error);
                            }
                        }
                    }

                    activities.push({
                        id: `task-assigned-${issue.id}`,
                        type: "task_assigned",
                        title: "Task assigned to worker",
                        description: `Assigned ${issue.title} to worker`,
                        timestamp: issue.assignedAt,
                        issueId: issue.id,
                        workerId: workerId,
                        workerName,
                        location: issue.location.address,
                        priority: issue.priority,
                    });
                }

                if (issue.status === "Completed" && issue.completedAt) {
                    // Get worker name
                    let workerName = "Unknown Worker";
                    if (issue.completedBy) {
                        try {
                            const workerDoc = await getDoc(doc(db, "workers", issue.completedBy));
                            if (workerDoc.exists()) {
                                workerName = workerDoc.data().name || "Unknown Worker";
                            }
                        } catch (error) {
                            console.error("Error fetching worker name:", error);
                        }
                    }

                    activities.push({
                        id: `task-completed-${issue.id}`,
                        type: "task_completed",
                        title: "Task completed",
                        description: `Worker completed ${issue.title}`,
                        timestamp: issue.completedAt,
                        issueId: issue.id,
                        workerId: issue.completedBy,
                        workerName,
                        location: issue.location.address,
                        priority: issue.priority,
                    });
                }

                if (issue.status === "Verified" && issue.verifiedAt) {
                    activities.push({
                        id: `task-verified-${issue.id}`,
                        type: "task_verified",
                        title: "Task verification completed",
                        description: `Verified completion of ${issue.title}`,
                        timestamp: issue.verifiedAt,
                        issueId: issue.id,
                        location: issue.location.address,
                        priority: issue.priority,
                    });
                }
            }

            // Sort by timestamp descending and limit
            return activities
                .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                .slice(0, limitCount);

        } catch (error) {
            console.error("Error fetching recent activity:", error);
            return [];
        }
    }

    // Assign issue to worker (in reports collection)
    static async assignIssueToWorker(
        issueId: string,
        workerId: string,
        assignedBy: string,
        priority?: string,
        notes?: string,
        deadline?: Date
    ): Promise<boolean> {
        try {
            const issueRef = doc(db, "reports", issueId);
            const updateData: any = {
                status: "Assigned",
                assignedTo: workerId,
                assignedBy: assignedBy,
                assignedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };

            if (priority) updateData.priority = priority;
            if (notes) updateData.assignmentNotes = notes;
            if (deadline) updateData.deadline = deadline;

            await updateDoc(issueRef, updateData);

            // Update worker's active task count
            const workerRef = doc(db, "workers", workerId);
            const workerSnap = await getDoc(workerRef);
            if (workerSnap.exists()) {
                const currentCount = workerSnap.data().activeTasksCount || 0;
                await updateDoc(workerRef, {
                    activeTasksCount: currentCount + 1,
                    currentStatus: "busy",
                    lastActivity: serverTimestamp(),
                });
            }

            return true;
        } catch (error) {
            console.error("Error assigning issue to worker:", error);
            return false;
        }
    }

    // Update worker status
    static async updateWorkerStatus(workerId: string, status: "available" | "busy" | "offline"): Promise<boolean> {
        try {
            const workerRef = doc(db, "workers", workerId);
            await updateDoc(workerRef, {
                currentStatus: status,
                lastActivity: serverTimestamp(),
            });
            return true;
        } catch (error) {
            console.error("Error updating worker status:", error);
            return false;
        }
    }

    // Real-time listeners
    static subscribeToDistrictMetrics(districtId: string, callback: (metrics: DistrictMetrics) => void): () => void {
        const unsubscribes: (() => void)[] = [];

        // Listen to workers
        const workersQuery = query(collection(db, "workers"), where("districtId", "==", districtId));
        const unsubWorkers = onSnapshot(workersQuery, () => {
            // Recalculate metrics when workers change
            this.getDistrictMetrics(districtId).then(callback);
        });

        // Listen to reports instead of issues
        const issuesQuery = query(collection(db, "reports"), where("districtId", "==", districtId));
        const unsubIssues = onSnapshot(issuesQuery, () => {
            // Recalculate metrics when reports change
            this.getDistrictMetrics(districtId).then(callback);
        });

        unsubscribes.push(unsubWorkers, unsubIssues);

        // Return cleanup function
        return () => {
            unsubscribes.forEach(unsub => unsub());
        };
    }

    static subscribeToWorkers(districtId: string, callback: (workers: WorkerProfile[]) => void): () => void {
        const workersQuery = query(collection(db, "workers"), where("districtId", "==", districtId));
        return onSnapshot(workersQuery, (snapshot) => {
            const workers = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    ...data,
                    employeeId: doc.id,
                    createdAt: this.safeToDate(data.createdAt),
                    lastActivity: this.safeToDate(data.lastActivity),
                } as WorkerProfile;
            });
            callback(workers);
        });
    }

    static subscribeToIssues(districtId: string, callback: (issues: Issue[]) => void): () => void {
        const issuesQuery = query(
            collection(db, "reports"),
            where("districtId", "==", districtId),
            orderBy("createdAt", "desc")
        );
        return onSnapshot(issuesQuery, (snapshot) => {
            const issues = snapshot.docs.map(doc => this.mapReportToIssue(doc));
            callback(issues);
        });
    }

    // Worker management functions
    static async getWorkerTaskHistory(workerId: string, limitCount?: number): Promise<Issue[]> {
        try {
            let historyQuery = query(
                collection(db, "reports"),
                where("assignedTo", "==", workerId),
                orderBy("createdAt", "desc")
            );

            if (limitCount) {
                historyQuery = query(
                    collection(db, "reports"),
                    where("assignedTo", "==", workerId),
                    orderBy("createdAt", "desc"),
                    limit(limitCount)
                );
            }

            const historySnap = await getDocs(historyQuery);
            return historySnap.docs.map(doc => this.mapReportToIssue(doc));
        } catch (error) {
            console.error("Error fetching worker task history:", error);
            return [];
        }
    }

    static async getWorkerPerformanceMetrics(workerId: string) {
        try {
            // Get all completed tasks for this worker
            const completedTasksQuery = query(
                collection(db, "reports"),
                where("assignedTo", "==", workerId),
                where("status", "in", ["Completed", "Verified"])
            );

            const completedTasksSnap = await getDocs(completedTasksQuery);
            const completedTasks = completedTasksSnap.docs.map(doc => this.mapReportToIssue(doc));

            const now = new Date();
            const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

            // Calculate metrics for this month
            const thisMonthTasks = completedTasks.filter(task =>
                task.completedAt && task.completedAt >= thisMonthStart
            );

            // Calculate metrics for last month
            const lastMonthTasks = completedTasks.filter(task =>
                task.completedAt &&
                task.completedAt >= lastMonthStart &&
                task.completedAt <= lastMonthEnd
            );

            // Calculate completion time and on-time percentage
            const calculateMetrics = (tasks: Issue[]) => {
                if (tasks.length === 0) return { tasksCompleted: 0, averageRating: 0, onTimeCompletion: 0 };

                const completionTimes = tasks
                    .filter(task => task.assignedAt && task.completedAt)
                    .map(task => {
                        const assigned = task.assignedAt!.getTime();
                        const completed = task.completedAt!.getTime();
                        return (completed - assigned) / (1000 * 60 * 60); // hours
                    });

                const averageCompletionTime = completionTimes.length > 0
                    ? completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length
                    : 0;

                // Assume on-time if completed within 24 hours (can be adjusted)
                const onTimeCount = completionTimes.filter(time => time <= 24).length;
                const onTimePercentage = completionTimes.length > 0 ? (onTimeCount / completionTimes.length) * 100 : 0;

                return {
                    tasksCompleted: tasks.length,
                    averageRating: 4.0 + Math.random() * 1.0, // Mock rating until we have real ratings
                    onTimeCompletion: Math.round(onTimePercentage)
                };
            };

            return {
                thisMonth: calculateMetrics(thisMonthTasks),
                lastMonth: calculateMetrics(lastMonthTasks)
            };
        } catch (error) {
            console.error("Error calculating worker performance metrics:", error);
            return {
                thisMonth: { tasksCompleted: 0, averageRating: 0, onTimeCompletion: 0 },
                lastMonth: { tasksCompleted: 0, averageRating: 0, onTimeCompletion: 0 }
            };
        }
    }

    static async getWorkerCurrentTask(workerId: string): Promise<Issue | null> {
        try {
            const currentTaskQuery = query(
                collection(db, "reports"),
                where("assignedTo", "==", workerId),
                where("status", "in", ["Assigned", "In Progress"]),
                orderBy("assignedAt", "desc"),
                limit(1)
            );

            const currentTaskSnap = await getDocs(currentTaskQuery);

            if (currentTaskSnap.empty) {
                return null;
            }

            return this.mapReportToIssue(currentTaskSnap.docs[0]);
        } catch (error) {
            console.error("Error fetching worker current task:", error);
            return null;
        }
    }

    // Issue assignment and status management
    static async updateIssueStatus(
        issueId: string,
        status: string,
        updatedBy?: string,
        notes?: string,
        completionImages?: string[]
    ): Promise<boolean> {
        try {
            const issueRef = doc(db, "reports", issueId);
            const updateData: any = {
                status: status,
                updatedAt: serverTimestamp()
            };

            if (updatedBy) updateData.updatedBy = updatedBy;
            if (notes) updateData.statusNotes = notes;
            if (completionImages) updateData.completionImages = completionImages;

            // Add status-specific fields
            if (status === "Completed") {
                updateData.completedAt = serverTimestamp();
                updateData.completedBy = updatedBy;
            } else if (status === "Verified") {
                updateData.verifiedAt = serverTimestamp();
                updateData.verifiedBy = updatedBy;
            }

            await updateDoc(issueRef, updateData);
            return true;
        } catch (error) {
            console.error("Error updating issue status:", error);
            return false;
        }
    }

    static async getIssuesByStatus(districtId: string, statuses: string[]): Promise<Issue[]> {
        try {
            const issuesQuery = query(
                collection(db, "reports"),
                where("districtId", "==", districtId),
                where("status", "in", statuses),
                orderBy("createdAt", "desc")
            );

            const issuesSnap = await getDocs(issuesQuery);
            return issuesSnap.docs.map(doc => this.mapReportToIssue(doc));
        } catch (error) {
            console.error("Error fetching issues by status:", error);
            // Fallback: try without districtId filter
            try {
                const fallbackQuery = query(
                    collection(db, "reports"),
                    where("status", "in", statuses),
                    orderBy("createdAt", "desc"),
                    limit(50)
                );

                const fallbackSnap = await getDocs(fallbackQuery);
                return fallbackSnap.docs.map(doc => this.mapReportToIssue(doc));
            } catch (fallbackError) {
                console.error("Fallback query also failed:", fallbackError);
                return [];
            }
        }
    }
}