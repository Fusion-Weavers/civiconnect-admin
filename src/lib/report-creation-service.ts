import { db } from '@/lib/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { LocationRoutingService } from './location-routing-service';

interface ReportCreationData {
    title: string;
    description: string;
    category: {
        main: string;
        sub?: string;
    };
    location: {
        address: string;
        lat: number;
        lng: number;
    };
    images: string[];
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    userId: string;
}

/**
 * Service to create reports with automatic location routing
 */
export class ReportCreationService {
    private locationService = new LocationRoutingService();

    /**
     * Create a new report with automatic district and state assignment
     */
    async createReport(reportData: ReportCreationData): Promise<string> {
        try {
            // First, determine the district and state based on location
            const routeResult = await this.locationService.routeLocation(reportData.location);

            // Create the report with routing information
            const reportDocument = {
                title: reportData.title,
                description: reportData.description,
                category: reportData.category,
                status: 'Reported',
                priority: reportData.priority || 'Medium',
                location: {
                    address: reportData.location.address,
                    lat: reportData.location.lat,
                    lng: reportData.location.lng,
                },
                images: reportData.images,

                // Auto-assigned routing information
                districtId: routeResult.districtId,
                stateId: routeResult.stateId,
                routingConfidence: routeResult.confidence,
                routingMethod: routeResult.method,

                // Reporter information
                userId: reportData.userId,
                reporter: {
                    userId: reportData.userId,
                    isAnonymized: false
                },

                // Timestamps
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),

                // Initialize arrays
                comments: [],
                internalNotes: [],
                eventLog: [
                    {
                        id: Date.now().toString(),
                        timestamp: new Date().toISOString(),
                        description: 'Report created successfully.',
                        type: 'creation'
                    },
                    {
                        id: (Date.now() + 1).toString(),
                        timestamp: new Date().toISOString(),
                        description: `Auto-assigned to ${routeResult.districtId} district (${routeResult.method} routing, ${routeResult.confidence} confidence)`,
                        type: 'auto_routing'
                    }
                ]
            };

            // Add the document to Firebase
            const docRef = await addDoc(collection(db, 'reports'), reportDocument);

            console.log(`✅ Created report ${docRef.id} with auto-routing to ${routeResult.districtId}`);

            return docRef.id;

        } catch (error) {
            console.error('Failed to create report with auto-routing:', error);

            // Fallback: Create report without routing (will be handled by auto-routing hook)
            const fallbackDocument = {
                title: reportData.title,
                description: reportData.description,
                category: reportData.category,
                status: 'Reported',
                priority: reportData.priority || 'Medium',
                location: reportData.location,
                images: reportData.images,
                userId: reportData.userId,
                reporter: {
                    userId: reportData.userId,
                    isAnonymized: false
                },
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                comments: [],
                internalNotes: [],
                eventLog: [
                    {
                        id: Date.now().toString(),
                        timestamp: new Date().toISOString(),
                        description: 'Report created successfully.',
                        type: 'creation'
                    }
                ]
            };

            const docRef = await addDoc(collection(db, 'reports'), fallbackDocument);
            console.log(`⚠️ Created report ${docRef.id} without routing (will be handled by auto-routing)`);

            return docRef.id;
        }
    }

    /**
     * Update an existing report with location routing if missing
     */
    async updateReportRouting(reportId: string, location: { address: string; lat: number; lng: number }) {
        try {
            const routeResult = await this.locationService.routeLocation(location);

            const reportRef = doc(db, 'reports', reportId);
            await updateDoc(reportRef, {
                districtId: routeResult.districtId,
                stateId: routeResult.stateId,
                routingConfidence: routeResult.confidence,
                routingMethod: routeResult.method,
                updatedAt: serverTimestamp()
            });

            console.log(`✅ Updated report ${reportId} with routing to ${routeResult.districtId}`);

        } catch (error) {
            console.error(`Failed to update report ${reportId} with routing:`, error);
            throw error;
        }
    }
}