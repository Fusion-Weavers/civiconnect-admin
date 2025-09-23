// Firebase Cloud Function for automatic issue routing
// This should be deployed to Firebase Functions

import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';

// Initialize Firebase Admin
initializeApp();
const db = getFirestore();

// Import location routing service (you'll need to adapt this for Cloud Functions)
// For now, I'll include the core routing logic here

interface LocationInfo {
    address: string;
    lat: number;
    lng: number;
}

interface RouteResult {
    stateId: string;
    districtId: string;
    confidence: 'high' | 'medium' | 'low';
    method: 'pincode' | 'geocoding' | 'address_parsing' | 'fallback';
}

// Simplified pincode mapping for West Bengal (include full mapping in production)
const westBengalPincodes: Record<string, string> = {
    // Kolkata (700xxx)
    '700001': 'WB_kolkata', '700002': 'WB_kolkata', '700003': 'WB_kolkata',
    '700047': 'WB_kolkata', // Example from your data
    // Howrah (711xxx)
    '711101': 'WB_howrah', '711102': 'WB_howrah',
    // Add more pincode mappings...
};

const districtToState: Record<string, string> = {
    'WB_kolkata': 'WB_admin',
    'WB_howrah': 'WB_admin',
    // Add more district to state mappings...
};

class CloudLocationRouter {
    private extractPincode(address: string): string | null {
        const pincodeRegex = /\b(\d{6})\b/g;
        const matches = address.match(pincodeRegex);
        return matches ? matches[0] : null;
    }

    private parseAddressForLocation(address: string): { state?: string; district?: string } {
        const lowerAddress = address.toLowerCase();

        if (lowerAddress.includes('west bengal') || lowerAddress.includes('wb') || lowerAddress.includes('bengal')) {
            if (lowerAddress.includes('kolkata') || lowerAddress.includes('calcutta')) {
                return { state: 'west bengal', district: 'kolkata' };
            }
            if (lowerAddress.includes('howrah')) {
                return { state: 'west bengal', district: 'howrah' };
            }
            return { state: 'west bengal' };
        }

        return {};
    }

    private geocodeLocation(lat: number, lng: number): { state?: string; district?: string } {
        // West Bengal boundaries
        if (lat >= 21.5 && lat <= 27.2 && lng >= 85.8 && lng <= 89.9) {
            // Kolkata area
            if (lat >= 22.4 && lat <= 22.7 && lng >= 88.2 && lng <= 88.5) {
                return { state: 'west bengal', district: 'kolkata' };
            }
            // Howrah area
            if (lat >= 22.5 && lat <= 22.7 && lng >= 88.1 && lng <= 88.4) {
                return { state: 'west bengal', district: 'howrah' };
            }
            return { state: 'west bengal' };
        }

        return {};
    }

    async routeLocation(location: LocationInfo): Promise<RouteResult> {
        // Method 1: Pincode mapping
        const pincode = this.extractPincode(location.address);
        if (pincode && westBengalPincodes[pincode]) {
            const districtId = westBengalPincodes[pincode];
            const stateId = districtToState[districtId];

            return {
                stateId,
                districtId,
                confidence: 'high',
                method: 'pincode'
            };
        }

        // Method 2: Address parsing
        const addressInfo = this.parseAddressForLocation(location.address);
        if (addressInfo.state && addressInfo.district) {
            const districtMapping: Record<string, string> = {
                'kolkata': 'WB_kolkata',
                'howrah': 'WB_howrah',
            };

            const districtId = districtMapping[addressInfo.district.toLowerCase()];
            if (districtId) {
                const stateId = districtToState[districtId];
                return {
                    stateId,
                    districtId,
                    confidence: 'medium',
                    method: 'address_parsing'
                };
            }
        }

        // Method 3: Geocoding
        const geoInfo = this.geocodeLocation(location.lat, location.lng);
        if (geoInfo.state && geoInfo.district) {
            const districtMapping: Record<string, string> = {
                'kolkata': 'WB_kolkata',
                'howrah': 'WB_howrah',
            };

            const districtId = districtMapping[geoInfo.district.toLowerCase()];
            if (districtId) {
                const stateId = districtToState[districtId];
                return {
                    stateId,
                    districtId,
                    confidence: 'medium',
                    method: 'geocoding'
                };
            }
        }

        // Fallback
        if (addressInfo.state === 'west bengal' || geoInfo.state === 'west bengal') {
            return {
                stateId: 'WB_admin',
                districtId: 'WB_kolkata',
                confidence: 'low',
                method: 'fallback'
            };
        }

        throw new Error('Unable to determine location routing');
    }

    async autoAssignIssue(issueId: string, location: LocationInfo, category: { main: string; sub: string }) {
        try {
            const routeResult = await this.routeLocation(location);

            // Find available workers
            const workersSnapshot = await db.collection('workers')
                .where('districtId', '==', routeResult.districtId)
                .where('department', '==', category.main)
                .where('status', '==', 'active')
                .get();

            if (workersSnapshot.empty) {
                logger.warn(`No workers found for district ${routeResult.districtId} and department ${category.main}`);
                return null;
            }

            // Find worker with least load
            let selectedWorker = null;
            let minLoad = Infinity;

            for (const workerDoc of workersSnapshot.docs) {
                const worker = workerDoc.data();
                const load = worker.assignedIssues || 0;
                if (load < minLoad && load < 10) { // Max 10 issues per worker
                    minLoad = load;
                    selectedWorker = workerDoc;
                }
            }

            if (!selectedWorker) {
                logger.warn('No available workers found for assignment');
                return null;
            }

            // Update issue with assignment
            await db.collection('reports').doc(issueId).update({
                assignedTo: selectedWorker.id,
                assignedAt: new Date().toISOString(),
                stateId: routeResult.stateId,
                districtId: routeResult.districtId,
                routingConfidence: routeResult.confidence,
                routingMethod: routeResult.method,
                updatedAt: new Date().toISOString()
            });

            // Update worker's load
            const currentLoad = selectedWorker.data().assignedIssues || 0;
            await db.collection('workers').doc(selectedWorker.id).update({
                assignedIssues: currentLoad + 1,
                lastAssigned: new Date().toISOString()
            });

            // Create notification
            await db.collection('worker_notifications').add({
                workerId: selectedWorker.id,
                issueId: issueId,
                type: 'new_assignment',
                title: 'New Issue Assigned',
                message: `New ${category.main} issue assigned: ${location.address}`,
                createdAt: new Date().toISOString(),
                read: false
            });

            logger.info(`Issue ${issueId} assigned to worker ${selectedWorker.id} in ${routeResult.districtId}`);

            return {
                workerId: selectedWorker.id,
                workerName: selectedWorker.data().name,
                ...routeResult
            };

        } catch (error) {
            logger.error('Error in auto-assignment:', error);
            throw error;
        }
    }
}

const locationRouter = new CloudLocationRouter();

// Cloud Function triggered when a new report is created
export const autoRouteNewIssue = onDocumentCreated('reports/{reportId}', async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.error('No data associated with the event');
        return;
    }

    const reportData = snapshot.data();
    const reportId = event.params.reportId;

    logger.info(`Processing new report: ${reportId}`);

    // Check if location data exists
    if (!reportData.location || !reportData.location.address) {
        logger.warn(`Report ${reportId} has no location data, skipping auto-routing`);
        return;
    }

    // Check if already routed
    if (reportData.stateId && reportData.districtId) {
        logger.info(`Report ${reportId} already has routing information`);
        return;
    }

    try {
        // Auto-assign the issue
        const assignment = await locationRouter.autoAssignIssue(
            reportId,
            reportData.location,
            reportData.category || { main: 'general', sub: 'other' }
        );

        if (assignment) {
            logger.info(`Successfully auto-assigned report ${reportId} to worker ${assignment.workerId}`);

            // Add event log entry
            const eventLogEntry = {
                description: `Auto-assigned to ${assignment.workerName} (${assignment.method} routing, ${assignment.confidence} confidence)`,
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                type: 'auto_assignment'
            };

            await db.collection('reports').doc(reportId).update({
                eventLog: [...(reportData.eventLog || []), eventLogEntry]
            });
        }
    } catch (error) {
        logger.error(`Failed to auto-route report ${reportId}:`, error);

        // Add error event log
        const errorLogEntry = {
            description: `Auto-assignment failed: ${error.message}`,
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            type: 'auto_assignment_error'
        };

        await db.collection('reports').doc(reportId).update({
            eventLog: [...(reportData.eventLog || []), errorLogEntry]
        });
    }
});

// Cloud Function to handle status updates and reassignments
export const handleIssueStatusUpdate = onDocumentUpdated('reports/{reportId}', async (event) => {
    const beforeData = event.data?.before.data();
    const afterData = event.data?.after.data();
    const reportId = event.params.reportId;

    if (!beforeData || !afterData) return;

    // Check if status changed to resolved/closed
    if (beforeData.status !== afterData.status &&
        (afterData.status === 'resolved' || afterData.status === 'closed')) {

        // Decrease worker's load if assigned
        if (afterData.assignedTo) {
            try {
                const workerRef = db.collection('workers').doc(afterData.assignedTo);
                const workerDoc = await workerRef.get();

                if (workerDoc.exists) {
                    const currentLoad = workerDoc.data()?.assignedIssues || 0;
                    await workerRef.update({
                        assignedIssues: Math.max(0, currentLoad - 1)
                    });

                    logger.info(`Decreased load for worker ${afterData.assignedTo} after issue ${reportId} was ${afterData.status}`);
                }
            } catch (error) {
                logger.error(`Failed to update worker load for resolved issue ${reportId}:`, error);
            }
        }
    }
});