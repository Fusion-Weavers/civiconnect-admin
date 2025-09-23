"use client";

import LocationRoutingManager from '@/components/admin/LocationRoutingManager';

export default function LocationRoutingPage() {
    return (
        <div className="container mx-auto py-10">
            {/* Header */}
            <div className="text-center space-y-2 mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Location-Based Issue Routing</h1>
                <p className="text-gray-600">
                    Manage automatic routing of citizen issues to appropriate state and district workers
                </p>
            </div>

            {/* Main Content */}
            <LocationRoutingManager />
        </div>
    );
}