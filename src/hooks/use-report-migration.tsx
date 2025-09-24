'use client';

import { useState } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LocationRoutingService } from '@/lib/location-routing-service';

export interface MigrationStatus {
    isRunning: boolean;
    totalFound: number;
    totalProcessed: number;
    totalUpdated: number;
    errors: number;
    progress: number;
    lastUpdate: string;
}

/**
 * Hook to manually trigger migration of reports without district assignment
 */
export function useReportMigration() {
    const [migrationStatus, setMigrationStatus] = useState<MigrationStatus>({
        isRunning: false,
        totalFound: 0,
        totalProcessed: 0,
        totalUpdated: 0,
        errors: 0,
        progress: 0,
        lastUpdate: ''
    });

    const runMigration = async (districtId?: string) => {
        setMigrationStatus(prev => ({
            ...prev,
            isRunning: true,
            totalFound: 0,
            totalProcessed: 0,
            totalUpdated: 0,
            errors: 0,
            progress: 0,
            lastUpdate: 'Starting migration...'
        }));

        try {
            const locationService = new LocationRoutingService();

            // Query for ALL reports and filter client-side for missing districtId
            // This is more reliable than Firestore's null queries
            let migrationQuery = query(
                collection(db, 'reports'),
                limit(100) // Get more reports to find unassigned ones
            );

            const querySnapshot = await getDocs(migrationQuery);
            
            // Filter for reports without district assignment
            const reportsToProcess = querySnapshot.docs.filter(doc => {
                const data = doc.data();
                return !data.districtId || data.districtId === null || data.districtId === '';
            });

            setMigrationStatus(prev => ({
                ...prev,
                totalFound: reportsToProcess.length,
                lastUpdate: `Found ${reportsToProcess.length} reports to process from ${querySnapshot.docs.length} total reports`
            }));

            let processed = 0;
            let updated = 0;
            let errors = 0;

            for (const docSnapshot of reportsToProcess) {
                const reportData = docSnapshot.data();
                const reportId = docSnapshot.id;

                console.log(`Processing report ${reportId}:`, {
                    hasLocation: !!reportData.location,
                    hasAddress: !!reportData.location?.address,
                    hasCoordinates: !!(reportData.location?.lat && reportData.location?.lng),
                    currentDistrictId: reportData.districtId
                });

                try {
                    // Skip if no location data
                    if (!reportData.location?.address && !reportData.location?.lat) {
                        console.log(`Skipping report ${reportId} - no location data`);
                        processed++;
                        continue;
                    }

                    const locationInfo = {
                        address: reportData.location.address || '',
                        lat: reportData.location.lat || 0,
                        lng: reportData.location.lng || 0
                    };

                    const routeResult = await locationService.routeLocation(locationInfo);

                    // If specific district requested, only update matching reports
                    if (districtId && routeResult.districtId !== districtId) {
                        processed++;
                        continue;
                    }

                    if (routeResult.districtId) {
                        // Update the report with routing information
                        const reportRef = doc(db, 'reports', reportId);
                        await updateDoc(reportRef, {
                            districtId: routeResult.districtId,
                            stateId: routeResult.stateId,
                            routingConfidence: routeResult.confidence,
                            routingMethod: routeResult.method,
                            updatedAt: new Date()
                        });

                        // Add event log entry
                        const eventLogEntry = {
                            description: `Manual migration: Auto-assigned to ${routeResult.districtId} district (${routeResult.method} routing, ${routeResult.confidence} confidence)`,
                            id: Date.now().toString(),
                            timestamp: new Date().toISOString(),
                            type: 'manual_migration'
                        };

                        const currentEventLog = reportData.eventLog || [];
                        await updateDoc(reportRef, {
                            eventLog: [...currentEventLog, eventLogEntry]
                        });

                        updated++;

                        setMigrationStatus(prev => ({
                            ...prev,
                            totalUpdated: updated,
                            lastUpdate: `Updated report ${reportId} → ${routeResult.districtId}`
                        }));
                    }

                    processed++;

                    // Update progress
                    setMigrationStatus(prev => ({
                        ...prev,
                        totalProcessed: processed,
                        progress: Math.round((processed / reportsToProcess.length) * 100)
                    }));

                    // Add small delay to prevent overwhelming Firebase
                    await new Promise(resolve => setTimeout(resolve, 100));

                } catch (error) {
                    console.error(`Error processing report ${reportId}:`, error);
                    errors++;
                    processed++;

                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

                    setMigrationStatus(prev => ({
                        ...prev,
                        totalProcessed: processed,
                        errors: errors,
                        progress: Math.round((processed / reportsToProcess.length) * 100),
                        lastUpdate: `Error processing report ${reportId}: ${errorMessage}`
                    }));
                }
            }

            setMigrationStatus(prev => ({
                ...prev,
                isRunning: false,
                lastUpdate: `Migration completed! Updated ${updated} reports, ${errors} errors`
            }));

            return {
                success: true,
                totalProcessed: processed,
                totalUpdated: updated,
                errors: errors
            };

        } catch (error) {
            console.error('Migration failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';

            setMigrationStatus(prev => ({
                ...prev,
                isRunning: false,
                lastUpdate: `Migration failed: ${errorMessage}`
            }));

            return {
                success: false,
                error: errorMessage
            };
        }
    };

    return {
        migrationStatus,
        runMigration
    };
}