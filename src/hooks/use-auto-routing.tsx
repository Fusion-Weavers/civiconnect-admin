'use client';

import { useEffect } from 'react';
import { collection, onSnapshot, query, where, updateDoc, doc, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LocationRoutingService } from '@/lib/location-routing-service';

/**
 * Hook to automatically assign district and state to new reports
 * that don't have routing information
 */
export function useAutoRouting() {
    useEffect(() => {
        const locationService = new LocationRoutingService();

        // Listen for ALL reports and filter client-side
        // This is more reliable than Firestore's null queries
        const reportsQuery = query(
            collection(db, 'reports'),
            limit(50)
        );

        const unsubscribe = onSnapshot(reportsQuery, async (snapshot) => {
            // Filter for reports without district assignment
            const unroutedDocs = snapshot.docs.filter(doc => {
                const data = doc.data();
                return !data.districtId || data.districtId === null || data.districtId === '';
            });

            console.log(`Found ${unroutedDocs.length} reports without district assignment out of ${snapshot.docs.length} total reports`);

            for (const docSnapshot of unroutedDocs) {
                const reportData = docSnapshot.data();
                const reportId = docSnapshot.id;

                // Skip if no location data
                if (!reportData.location?.address && !reportData.location?.lat) {
                    continue;
                }

                try {
                    const locationInfo = {
                        address: reportData.location.address || '',
                        lat: reportData.location.lat || 0,
                        lng: reportData.location.lng || 0
                    };

                    const routeResult = await locationService.routeLocation(locationInfo);

                    if (routeResult.districtId) {
                        // Update the report with routing information
                        const reportRef = doc(db, 'reports', reportId);
                        await updateDoc(reportRef, {
                            districtId: routeResult.districtId,
                            stateId: routeResult.stateId,
                            routingConfidence: routeResult.confidence,
                            routingMethod: routeResult.method
                        });

                        console.log(`✅ Auto-routed report ${reportId} to ${routeResult.districtId} (${routeResult.method})`);

                        // Add event log entry
                        const eventLogEntry = {
                            description: `Auto-assigned district: ${routeResult.districtId} (${routeResult.method} routing, ${routeResult.confidence} confidence)`,
                            id: Date.now().toString(),
                            timestamp: new Date().toISOString(),
                            type: 'auto_routing'
                        };

                        // Update event log
                        const currentEventLog = reportData.eventLog || [];
                        await updateDoc(reportRef, {
                            eventLog: [...currentEventLog, eventLogEntry]
                        });
                    }
                } catch (error) {
                    console.warn(`Failed to route report ${reportId}:`, error);
                }
            }
        });

        return unsubscribe;
    }, []);
}