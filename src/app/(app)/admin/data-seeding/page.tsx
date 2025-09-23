"use client";

import { StateAdminSeeder } from '@/components/admin/StateAdminSeeder';
import { SeedWorkersButton } from '@/components/SeedWorkersButton';
import { SeedDistrictOfficersButton } from '@/components/SeedDistrictOfficersButton';
import CleanupStatesButton from '@/components/admin/CleanupStatesButton';
import CleanupDistrictsButton from '@/components/admin/CleanupDistrictsButton';
import SimpleStateCleanupButton from '@/components/admin/SimpleStateCleanupButton';
import { FixAuthButton } from '@/components/admin/FixAuthButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, Shield, Users, RefreshCw, MapPin, Navigation } from 'lucide-react';
import Link from 'next/link';

export default function DataSeedingPage() {
    // Temporarily remove security restrictions for testing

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
                            Seed West Bengal district officers and district data
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Status:</span>
                                    <span className="font-medium text-green-600">Ready</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>WB Districts:</span>
                                    <span className="font-medium">23 (All districts)</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Officers:</span>
                                    <span className="font-medium text-xs">Kolkata, Howrah, Darjeeling, Malda, etc.</span>
                                </div>
                            </div>
                            <SeedDistrictOfficersButton />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg">
                            <Shield className="h-5 w-5 mr-2 text-purple-600" />
                            Workers with Authentication
                        </CardTitle>
                        <CardDescription>
                            Seed West Bengal worker profiles with Firebase Auth accounts for worker app login
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Status:</span>
                                    <span className="font-medium text-green-600">Ready with Auth</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>WB Workers:</span>
                                    <span className="font-medium">12 (Kolkata & Howrah)</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Authentication:</span>
                                    <span className="font-medium text-green-600">Email + Password (Worker@123)</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Departments:</span>
                                    <span className="font-medium text-xs">Public Works, Utilities, Parks & Rec, Public Safety, Code Enforcement, Other</span>
                                </div>
                                <div className="text-xs text-purple-700 mt-2 p-2 bg-purple-100 rounded">
                                    <strong>New:</strong> Creates Firebase Auth accounts with emails like arjun.das@civiconnect.gov.in (Password: Worker@123)
                                </div>
                            </div>
                            <SeedWorkersButton className="w-full" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Authentication Fix */}
            <FixAuthButton />

            {/* State Admin Seeder */}
            <StateAdminSeeder />

            {/* State ID Cleanup */}
            <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg text-orange-800">
                        <RefreshCw className="h-5 w-5 mr-2" />
                        State ID Cleanup
                    </CardTitle>
                    <CardDescription className="text-orange-700">
                        Fix auto-generated state IDs and state admin user IDs to clean, readable format
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="text-sm text-orange-700 space-y-2">
                            <p>
                                <strong>Problem:</strong> States created with random IDs like "2gzPHv3QRwsaXfHentuX" and users with Firebase UIDs
                            </p>
                            <p>
                                <strong>Solution:</strong> Clean up and recreate with proper IDs like "WB_admin" and "WB_admin_user"
                            </p>
                            <p>
                                <strong>Process:</strong> Deletes old states & users → Recreates with clean IDs → Adds districts → Updates references
                            </p>
                            <p>
                                <strong>Districts:</strong> West Bengal will include all 23 district IDs in its districts array
                            </p>
                        </div>
                        <CleanupStatesButton className="w-full" />
                    </div>
                </CardContent>
            </Card>

            {/* Simple State Cleanup (Testing) */}
            <Card className="border-yellow-200 bg-yellow-50">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg text-yellow-800">
                        <RefreshCw className="h-5 w-5 mr-2" />
                        Simple State Cleanup (Test)
                    </CardTitle>
                    <CardDescription className="text-yellow-700">
                        Simple cleanup without complex authentication - for testing permissions
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="text-sm text-yellow-700 space-y-2">
                            <p>
                                <strong>Purpose:</strong> Bypass complex auth to test if basic Firestore operations work
                            </p>
                            <p>
                                <strong>Process:</strong> Delete all states/users → Create clean WB admin without UID field
                            </p>
                            <p>
                                <strong>Use this if:</strong> The main cleanup button fails due to permissions
                            </p>
                        </div>
                        <SimpleStateCleanupButton />
                    </div>
                </CardContent>
            </Card>

            {/* District ID Cleanup */}
            <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg text-blue-800">
                        <MapPin className="h-5 w-5 mr-2" />
                        District ID Cleanup
                    </CardTitle>
                    <CardDescription className="text-blue-700">
                        Fix auto-generated district IDs and district officer user IDs to clean, readable format
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="text-sm text-blue-700 space-y-2">
                            <p>
                                <strong>Problem:</strong> Districts created with random IDs like "CIoGSZIYAXHzFdxMZVmA" and officers with Firebase UIDs
                            </p>
                            <p>
                                <strong>Solution:</strong> Clean up and recreate with proper IDs like "WB_kolkata" and "WB_kolkata_officer"
                            </p>
                            <p>
                                <strong>Process:</strong> Deletes old districts & users → Recreates with clean IDs → Updates user & worker references
                            </p>
                            <p>
                                <strong>Coverage:</strong> All 23 West Bengal districts with district officers
                            </p>
                        </div>
                        <CleanupDistrictsButton className="w-full" />
                    </div>
                </CardContent>
            </Card>

            {/* Location Routing System */}
            <Card className="border-green-200 bg-green-50">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg text-green-800">
                        <Navigation className="h-5 w-5 mr-2" />
                        Location-Based Issue Routing
                    </CardTitle>
                    <CardDescription className="text-green-700">
                        Automatic routing of citizen issues to correct state and district based on pincode and location
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="text-sm text-green-700 space-y-2">
                            <p>
                                <strong>Feature:</strong> Auto-assign citizen issues to appropriate workers based on location/pincode
                            </p>
                            <p>
                                <strong>Methods:</strong> Pincode mapping (high confidence) → Address parsing → Geocoding → Fallback
                            </p>
                            <p>
                                <strong>Coverage:</strong> West Bengal with 23 districts, extensible for all Indian states
                            </p>
                            <p>
                                <strong>Benefits:</strong> Automatic routing, load balancing, improved response times
                            </p>
                        </div>
                        <Link href="/admin/location-routing">
                            <button className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors">
                                Manage Location Routing
                            </button>
                        </Link>
                    </div>
                </CardContent>
            </Card>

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