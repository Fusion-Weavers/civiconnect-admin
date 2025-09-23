import { db } from './firebase';
import { collection, query, where, getDocs, doc, updateDoc, addDoc, writeBatch } from 'firebase/firestore';
import { westBengalPincodes, districtToState } from './pincode-mapping';

export interface LocationInfo {
    address: string;
    lat: number;
    lng: number;
    pincode?: string;
}

export interface RouteResult {
    stateId: string;
    districtId: string;
    confidence: 'high' | 'medium' | 'low';
    method: 'pincode' | 'geocoding' | 'address_parsing' | 'fallback';
}

export class LocationRoutingService {
    /**
     * Extract pincode from address string
     */
    private extractPincode(address: string): string | null {
        // Match 6-digit pincode patterns
        const pincodeRegex = /\b(\d{6})\b/g;
        const matches = address.match(pincodeRegex);
        return matches ? matches[0] : null;
    }

    /**
     * Extract state and district from address string
     */
    private parseAddressForLocation(address: string): { state?: string; district?: string } {
        const lowerAddress = address.toLowerCase();

        // West Bengal variations
        if (lowerAddress.includes('west bengal') || lowerAddress.includes('wb') || lowerAddress.includes('bengal')) {
            // Check for Kolkata
            if (lowerAddress.includes('kolkata') || lowerAddress.includes('calcutta')) {
                return { state: 'west bengal', district: 'kolkata' };
            }
            // Check for Howrah
            if (lowerAddress.includes('howrah')) {
                return { state: 'west bengal', district: 'howrah' };
            }
            // Check for other districts
            if (lowerAddress.includes('darjeeling')) {
                return { state: 'west bengal', district: 'darjeeling' };
            }
            if (lowerAddress.includes('nadia')) {
                return { state: 'west bengal', district: 'nadia' };
            }
            // Add more district checks as needed...

            return { state: 'west bengal' };
        }

        // Add other states as needed...
        return {};
    }

    /**
     * Use geocoding boundaries to determine location (placeholder for now)
     */
    private async geocodeLocation(lat: number, lng: number): Promise<{ state?: string; district?: string }> {
        // West Bengal approximate boundaries
        // Lat: 21.5°N to 27.2°N, Lng: 85.8°E to 89.9°E
        if (lat >= 21.5 && lat <= 27.2 && lng >= 85.8 && lng <= 89.9) {
            // More specific geocoding for districts within WB
            // Kolkata: Lat ~22.5, Lng ~88.3
            if (lat >= 22.4 && lat <= 22.7 && lng >= 88.2 && lng <= 88.5) {
                return { state: 'west bengal', district: 'kolkata' };
            }
            // Howrah: Adjacent to Kolkata
            if (lat >= 22.5 && lat <= 22.7 && lng >= 88.1 && lng <= 88.4) {
                return { state: 'west bengal', district: 'howrah' };
            }
            // Darjeeling: Northern part
            if (lat >= 26.7 && lat <= 27.2 && lng >= 88.0 && lng <= 88.5) {
                return { state: 'west bengal', district: 'darjeeling' };
            }

            return { state: 'west bengal' };
        }

        // Add other state boundaries as needed...
        return {};
    }

    /**
     * Main routing function to determine state and district
     */
    async routeLocation(location: LocationInfo): Promise<RouteResult> {
        // Method 1: Try pincode mapping first (highest confidence)
        const pincode = this.extractPincode(location.address);
        if (pincode && westBengalPincodes[pincode as keyof typeof westBengalPincodes]) {
            const districtId = westBengalPincodes[pincode as keyof typeof westBengalPincodes];
            const stateId = districtToState[districtId];

            return {
                stateId,
                districtId,
                confidence: 'high',
                method: 'pincode'
            };
        }

        // Method 2: Try address parsing (medium confidence)
        const addressInfo = this.parseAddressForLocation(location.address);
        if (addressInfo.state && addressInfo.district) {
            // Convert to our district format
            const districtMapping: Record<string, string> = {
                'kolkata': 'WB_kolkata',
                'howrah': 'WB_howrah',
                'darjeeling': 'WB_darjeeling',
                'nadia': 'WB_nadia',
                // Add more mappings...
            };

            const districtId = districtMapping[addressInfo.district.toLowerCase()];
            if (districtId) {
                const stateId = districtToState[districtId as keyof typeof districtToState];
                return {
                    stateId,
                    districtId,
                    confidence: 'medium',
                    method: 'address_parsing'
                };
            }
        }

        // Method 3: Try geocoding (medium confidence)
        const geoInfo = await this.geocodeLocation(location.lat, location.lng);
        if (geoInfo.state && geoInfo.district) {
            const districtMapping: Record<string, string> = {
                'kolkata': 'WB_kolkata',
                'howrah': 'WB_howrah',
                'darjeeling': 'WB_darjeeling',
                // Add more mappings...
            };

            const districtId = districtMapping[geoInfo.district.toLowerCase()];
            if (districtId) {
                const stateId = districtToState[districtId as keyof typeof districtToState];
                return {
                    stateId,
                    districtId,
                    confidence: 'medium',
                    method: 'geocoding'
                };
            }
        }

        // Method 4: Fallback - if we know the state but not district
        if (addressInfo.state === 'west bengal' || geoInfo.state === 'west bengal') {
            return {
                stateId: 'WB_admin',
                districtId: 'WB_kolkata', // Default to main district
                confidence: 'low',
                method: 'fallback'
            };
        }

        // Final fallback - unknown location
        throw new Error('Unable to determine location routing for the provided address and coordinates');
    }

    /**
     * Auto-assign issue to appropriate workers based on location
     */
    async autoAssignIssue(issueId: string, location: LocationInfo, category: { main: string; sub: string }) {
        try {
            const routeResult = await this.routeLocation(location);

            // Find appropriate workers for this district and category
            const workersQuery = query(
                collection(db, 'workers'),
                where('districtId', '==', routeResult.districtId),
                where('department', '==', category.main)
            );

            const workersSnapshot = await getDocs(workersQuery);

            if (workersSnapshot.empty) {
                console.warn(`No workers found for district ${routeResult.districtId} and department ${category.main}`);
                return null;
            }

            // Get available workers (not overloaded)
            const availableWorkers = workersSnapshot.docs.filter(doc => {
                const worker = doc.data();
                return worker.status === 'active' && (worker.assignedIssues || 0) < 10; // Max 10 issues per worker
            });

            if (availableWorkers.length === 0) {
                console.warn('No available workers found for assignment');
                return null;
            }

            // Assign to worker with least load
            const selectedWorker = availableWorkers.reduce((prev, current) => {
                const prevLoad = prev.data().assignedIssues || 0;
                const currentLoad = current.data().assignedIssues || 0;
                return currentLoad < prevLoad ? current : prev;
            });

            // Update issue with assignment
            const issueRef = doc(db, 'reports', issueId);
            await updateDoc(issueRef, {
                assignedTo: selectedWorker.id,
                assignedAt: new Date().toISOString(),
                stateId: routeResult.stateId,
                districtId: routeResult.districtId,
                routingConfidence: routeResult.confidence,
                routingMethod: routeResult.method,
                updatedAt: new Date().toISOString()
            });

            // Update worker's assigned issues count
            const workerRef = doc(db, 'workers', selectedWorker.id);
            const currentLoad = selectedWorker.data().assignedIssues || 0;
            await updateDoc(workerRef, {
                assignedIssues: currentLoad + 1,
                lastAssigned: new Date().toISOString()
            });

            // Create notification for worker
            await addDoc(collection(db, 'worker_notifications'), {
                workerId: selectedWorker.id,
                issueId: issueId,
                type: 'new_assignment',
                title: 'New Issue Assigned',
                message: `New ${category.main} issue assigned: ${location.address}`,
                createdAt: new Date().toISOString(),
                read: false
            });

            console.log(`Issue ${issueId} assigned to worker ${selectedWorker.id} in ${routeResult.districtId}`);

            return {
                workerId: selectedWorker.id,
                workerName: selectedWorker.data().name,
                ...routeResult
            };

        } catch (error) {
            console.error('Error in auto-assignment:', error);
            throw error;
        }
    }

    /**
     * Get issues for a specific state (for state admin dashboard)
     */
    async getIssuesForState(stateId: string, status?: string) {
        let issuesQuery = query(
            collection(db, 'reports'),
            where('stateId', '==', stateId)
        );

        if (status) {
            issuesQuery = query(
                collection(db, 'reports'),
                where('stateId', '==', stateId),
                where('status', '==', status)
            );
        }

        const snapshot = await getDocs(issuesQuery);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    /**
     * Get issues for a specific district (for district officer dashboard)
     */
    async getIssuesForDistrict(districtId: string, status?: string) {
        let issuesQuery = query(
            collection(db, 'reports'),
            where('districtId', '==', districtId)
        );

        if (status) {
            issuesQuery = query(
                collection(db, 'reports'),
                where('districtId', '==', districtId),
                where('status', '==', status)
            );
        }

        const snapshot = await getDocs(issuesQuery);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    /**
     * Batch update existing issues with location routing
     */
    async updateExistingIssuesWithRouting() {
        const issuesSnapshot = await getDocs(collection(db, 'reports'));
        const batch = writeBatch(db);
        let updateCount = 0;

        for (const issueDoc of issuesSnapshot.docs) {
            const issue = issueDoc.data();

            // Skip if already has routing info
            if (issue.stateId && issue.districtId) {
                continue;
            }

            // Skip if no location data
            if (!issue.location) {
                continue;
            }

            try {
                const routeResult = await this.routeLocation(issue.location);

                batch.update(doc(db, 'reports', issueDoc.id), {
                    stateId: routeResult.stateId,
                    districtId: routeResult.districtId,
                    routingConfidence: routeResult.confidence,
                    routingMethod: routeResult.method,
                    updatedAt: new Date().toISOString()
                });

                updateCount++;

                // Commit batch every 500 updates (Firestore limit)
                if (updateCount % 500 === 0) {
                    await batch.commit();
                    console.log(`Updated ${updateCount} issues so far...`);
                }
            } catch (error) {
                console.error(`Failed to route issue ${issueDoc.id}:`, error);
                continue;
            }
        }

        // Commit remaining updates
        if (updateCount % 500 !== 0) {
            await batch.commit();
        }

        console.log(`Completed batch update: ${updateCount} issues updated with routing information`);
        return updateCount;
    }
}

// Export singleton instance
export const locationRouter = new LocationRoutingService();