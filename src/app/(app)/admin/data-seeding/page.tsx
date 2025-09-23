"use client";

import { StateAdminSeeder } from '@/components/admin/StateAdminSeeder';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Database, Shield, Users } from 'lucide-react';

export default function DataSeedingPage() {
    const { user, role } = useAuth();

    // Only allow state_admin roles to access this page (super_admin is legacy)
    if (role !== 'state_admin' && user?.email !== 'admin@civiconnect.gov.in') {
        return (
            <div className="container mx-auto py-10">
                <Card className="max-w-md mx-auto">
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <Shield className="h-12 w-12 text-red-500 mx-auto" />
                            <h2 className="text-lg font-semibold">Access Denied</h2>
                            <p className="text-sm text-gray-600">
                                You don't have permission to access this data seeding page.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Data Seeding Dashboard</h1>
                <p className="text-gray-600">
                    Initialize and manage system data for the CiviConnect platform
                </p>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg">
                            <Users className="h-5 w-5 mr-2 text-blue-600" />
                            State Admins
                        </CardTitle>
                        <CardDescription>
                            Seed state admin accounts for all Indian states and union territories
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Total States/UTs:</span>
                                <span className="font-medium">36</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Auth + Firestore:</span>
                                <span className="font-medium">✓ Supported</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg">
                            <Database className="h-5 w-5 mr-2 text-green-600" />
                            Districts
                        </CardTitle>
                        <CardDescription>
                            Seed district data and officer assignments (Coming Soon)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Status:</span>
                                <span className="font-medium text-gray-500">Planned</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Districts:</span>
                                <span className="font-medium">~750</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg">
                            <Shield className="h-5 w-5 mr-2 text-purple-600" />
                            Workers
                        </CardTitle>
                        <CardDescription>
                            Seed field worker profiles and assignments (Coming Soon)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Status:</span>
                                <span className="font-medium text-gray-500">Planned</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Workers:</span>
                                <span className="font-medium">~5000+</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* State Admin Seeder */}
            <StateAdminSeeder />

            {/* Safety Notice */}
            <Card className="border-yellow-200 bg-yellow-50">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg text-yellow-800">
                        <Shield className="h-5 w-5 mr-2" />
                        Safety & Security Notice
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-yellow-700 space-y-2">
                        <p>
                            <strong>Production Environment:</strong> This seeding process creates real users and data in your Firebase project.
                        </p>
                        <p>
                            <strong>Security:</strong> All seeded accounts use a default password. Ensure users change their passwords after first login.
                        </p>
                        <p>
                            <strong>Backup:</strong> Consider backing up your Firestore data before running large seeding operations.
                        </p>
                        <p>
                            <strong>Rate Limits:</strong> Firebase has rate limits. The seeding process includes delays to prevent hitting these limits.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}