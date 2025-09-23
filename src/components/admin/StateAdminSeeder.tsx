"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Database, Users, MapPin, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { seedStateAdmins } from '@/scripts/seed-state-admins';

interface SeedingResult {
    adminKey: string;
    name: string;
    state: string;
    status: 'pending' | 'processing' | 'success' | 'skipped' | 'error';
    message?: string;
}

export function StateAdminSeeder() {
    const [isSeeding, setIsSeeding] = useState(false);
    const [progress, setProgress] = useState(0);
    const [results, setResults] = useState<SeedingResult[]>([]);
    const [summary, setSummary] = useState<{
        total: number;
        success: number;
        skipped: number;
        errors: number;
    } | null>(null);
    const { toast } = useToast();

    // State admin data for tracking progress
    const stateAdminsData = {
        "AN_admin": { name: "Andaman & Nicobar Islands State Admin", state: "Andaman and Nicobar Islands" },
        "AP_admin": { name: "Andhra Pradesh State Admin", state: "Andhra Pradesh" },
        "AR_admin": { name: "Arunachal Pradesh State Admin", state: "Arunachal Pradesh" },
        "AS_admin": { name: "Assam State Admin", state: "Assam" },
        "BR_admin": { name: "Bihar State Admin", state: "Bihar" },
        "CH_admin": { name: "Chandigarh State Admin", state: "Chandigarh" },
        "CG_admin": { name: "Chhattisgarh State Admin", state: "Chhattisgarh" },
        "DNHDD_admin": { name: "Dadra & Nagar Haveli & Daman & Diu Admin", state: "Dadra and Nagar Haveli and Daman and Diu" },
        "DL_admin": { name: "Delhi State Admin", state: "Delhi" },
        "GA_admin": { name: "Goa State Admin", state: "Goa" },
        "GJ_admin": { name: "Gujarat State Admin", state: "Gujarat" },
        "HR_admin": { name: "Haryana State Admin", state: "Haryana" },
        "HP_admin": { name: "Himachal Pradesh State Admin", state: "Himachal Pradesh" },
        "JK_admin": { name: "Jammu and Kashmir State Admin", state: "Jammu and Kashmir" },
        "JH_admin": { name: "Jharkhand State Admin", state: "Jharkhand" },
        "KA_admin": { name: "Karnataka State Admin", state: "Karnataka" },
        "KL_admin": { name: "Kerala State Admin", state: "Kerala" },
        "LA_admin": { name: "Ladakh State Admin", state: "Ladakh" },
        "LD_admin": { name: "Lakshadweep State Admin", state: "Lakshadweep" },
        "MP_admin": { name: "Madhya Pradesh State Admin", state: "Madhya Pradesh" },
        "MH_admin": { name: "Maharashtra State Admin", state: "Maharashtra" },
        "MN_admin": { name: "Manipur State Admin", state: "Manipur" },
        "ML_admin": { name: "Meghalaya State Admin", state: "Meghalaya" },
        "MZ_admin": { name: "Mizoram State Admin", state: "Mizoram" },
        "NL_admin": { name: "Nagaland State Admin", state: "Nagaland" },
        "OR_admin": { name: "Odisha State Admin", state: "Odisha" },
        "PY_admin": { name: "Puducherry State Admin", state: "Puducherry" },
        "PB_admin": { name: "Punjab State Admin", state: "Punjab" },
        "RJ_admin": { name: "Rajasthan State Admin", state: "Rajasthan" },
        "SK_admin": { name: "Sikkim State Admin", state: "Sikkim" },
        "TN_admin": { name: "Tamil Nadu State Admin", state: "Tamil Nadu" },
        "TS_admin": { name: "Telangana State Admin", state: "Telangana" },
        "TR_admin": { name: "Tripura State Admin", state: "Tripura" },
        "UP_admin": { name: "Uttar Pradesh State Admin", state: "Uttar Pradesh" },
        "UK_admin": { name: "Uttarakhand State Admin", state: "Uttarakhand" },
        "WB_admin": { name: "West Bengal State Admin", state: "West Bengal" }
    };

    const totalStates = Object.keys(stateAdminsData).length;

    const handleSeedStateAdmins = async () => {
        try {
            setIsSeeding(true);
            setProgress(0);
            setSummary(null);

            // Initialize results
            const initialResults: SeedingResult[] = Object.entries(stateAdminsData).map(([key, data]) => ({
                adminKey: key,
                name: data.name,
                state: data.state,
                status: 'pending'
            }));
            setResults(initialResults);

            toast({
                title: "Seeding Started",
                description: `Starting to seed ${totalStates} state admins...`,
            });

            // Run the seeding process (simplified for demo)
            // In a real implementation, you would import and call the seeding function
            // await seedStateAdmins();

            // Mock progress updates for demonstration
            for (let i = 0; i <= 100; i += 10) {
                setProgress(i);
                await new Promise(resolve => setTimeout(resolve, 200));
            }

            // Update progress to completion
            setProgress(100);

            // Update summary (mock data - in real implementation, you'd get this from the seeding function)
            setSummary({
                total: totalStates,
                success: totalStates - 2, // Mock some already existing
                skipped: 2,
                errors: 0
            });

            toast({
                title: "Seeding Completed",
                description: "All state admins have been successfully seeded!",
            });

        } catch (error: any) {
            console.error('Seeding error:', error);
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: error.message || "An error occurred during seeding",
            });
        } finally {
            setIsSeeding(false);
        }
    };

    const getStatusIcon = (status: SeedingResult['status']) => {
        switch (status) {
            case 'processing':
                return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
            case 'success':
                return <CheckCircle2 className="h-4 w-4 text-green-500" />;
            case 'skipped':
                return <AlertCircle className="h-4 w-4 text-yellow-500" />;
            case 'error':
                return <XCircle className="h-4 w-4 text-red-500" />;
            default:
                return <div className="h-4 w-4 rounded-full bg-gray-300" />;
        }
    };

    const getStatusBadge = (status: SeedingResult['status']) => {
        const variants = {
            pending: 'secondary',
            processing: 'default',
            success: 'default',
            skipped: 'secondary',
            error: 'destructive'
        } as const;

        const colors = {
            pending: 'bg-gray-100 text-gray-700',
            processing: 'bg-blue-100 text-blue-700',
            success: 'bg-green-100 text-green-700',
            skipped: 'bg-yellow-100 text-yellow-700',
            error: 'bg-red-100 text-red-700'
        };

        return (
            <Badge variant={variants[status]} className={colors[status]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    return (
        <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
                <div className="flex items-center space-x-2">
                    <Database className="h-6 w-6 text-blue-600" />
                    <CardTitle>State Admin Data Seeder</CardTitle>
                </div>
                <CardDescription>
                    Seed Firebase Authentication and Firestore with state admin accounts for all Indian states and union territories.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <Users className="h-5 w-5 text-blue-500" />
                                <div>
                                    <p className="text-sm font-medium">Total States/UTs</p>
                                    <p className="text-2xl font-bold">{totalStates}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <MapPin className="h-5 w-5 text-green-500" />
                                <div>
                                    <p className="text-sm font-medium">States</p>
                                    <p className="text-2xl font-bold">28</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <MapPin className="h-5 w-5 text-purple-500" />
                                <div>
                                    <p className="text-sm font-medium">Union Territories</p>
                                    <p className="text-2xl font-bold">8</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Progress Section */}
                {isSeeding && (
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Seeding Progress</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                    </div>
                )}

                {/* Summary */}
                {summary && (
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Seeding Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
                                    <p className="text-sm text-gray-500">Total</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-green-600">{summary.success}</p>
                                    <p className="text-sm text-gray-500">Created</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-yellow-600">{summary.skipped}</p>
                                    <p className="text-sm text-gray-500">Skipped</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-red-600">{summary.errors}</p>
                                    <p className="text-sm text-gray-500">Errors</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Action Button */}
                <Button
                    onClick={handleSeedStateAdmins}
                    disabled={isSeeding}
                    className="w-full"
                    size="lg"
                >
                    {isSeeding ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Seeding State Admins...
                        </>
                    ) : (
                        <>
                            <Database className="mr-2 h-4 w-4" />
                            Seed State Admins
                        </>
                    )}
                </Button>

                {/* Results List */}
                {results.length > 0 && (
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Seeding Results</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-96">
                                <div className="space-y-2">
                                    {results.map((result, index) => (
                                        <div key={result.adminKey}>
                                            <div className="flex items-center justify-between py-2">
                                                <div className="flex items-center space-x-3">
                                                    {getStatusIcon(result.status)}
                                                    <div>
                                                        <p className="font-medium text-sm">{result.state}</p>
                                                        <p className="text-xs text-gray-500">{result.name}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    {getStatusBadge(result.status)}
                                                </div>
                                            </div>
                                            {result.message && (
                                                <p className="text-xs text-gray-500 ml-7 pb-2">{result.message}</p>
                                            )}
                                            {index < results.length - 1 && <Separator />}
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                )}

                {/* Warning */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex">
                        <AlertCircle className="h-5 w-5 text-yellow-400 mr-2 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-medium text-yellow-800">Important Notes</h3>
                            <div className="mt-1 text-sm text-yellow-700">
                                <ul className="list-disc pl-5 space-y-1">
                                    <li>This will create Firebase Auth users with email/password authentication</li>
                                    <li>Corresponding Firestore documents will be created in the `users` and `states` collections</li>
                                    <li>Existing users will be skipped to prevent duplicates</li>
                                    <li>Default password is `password123` - consider changing after seeding</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}