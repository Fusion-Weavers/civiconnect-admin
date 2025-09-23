import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LocationRoutingService, RouteResult } from '@/lib/location-routing-service';
import { MapPin, Navigation, AlertCircle, CheckCircle, Clock, Users } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface LocationTestResult {
    input: {
        address: string;
        lat: number;
        lng: number;
    };
    result: RouteResult;
    timestamp: string;
}

export function LocationRoutingManager() {
    const [testAddress, setTestAddress] = useState('');
    const [testLat, setTestLat] = useState('');
    const [testLng, setTestLng] = useState('');
    const [testResults, setTestResults] = useState<LocationTestResult[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [batchUpdateStatus, setBatchUpdateStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
    const [updateProgress, setUpdateProgress] = useState(0);
    const [routingStats, setRoutingStats] = useState({
        totalIssues: 0,
        routedIssues: 0,
        unroutedIssues: 0,
        highConfidence: 0,
        mediumConfidence: 0,
        lowConfidence: 0
    });

    const locationRouter = new LocationRoutingService();

    useEffect(() => {
        loadRoutingStats();
    }, []);

    const loadRoutingStats = async () => {
        try {
            // This would query your Firestore to get actual stats
            // For now, using placeholder data
            setRoutingStats({
                totalIssues: 150,
                routedIssues: 120,
                unroutedIssues: 30,
                highConfidence: 85,
                mediumConfidence: 25,
                lowConfidence: 10
            });
        } catch (error) {
            console.error('Failed to load routing stats:', error);
        }
    };

    const testLocationRouting = async () => {
        if (!testAddress || !testLat || !testLng) {
            toast({
                title: "Missing Information",
                description: "Please provide address, latitude, and longitude for testing",
                variant: "destructive",
            });
            return;
        }

        setIsProcessing(true);
        try {
            const result = await locationRouter.routeLocation({
                address: testAddress,
                lat: parseFloat(testLat),
                lng: parseFloat(testLng)
            });

            const testResult: LocationTestResult = {
                input: {
                    address: testAddress,
                    lat: parseFloat(testLat),
                    lng: parseFloat(testLng)
                },
                result,
                timestamp: new Date().toISOString()
            };

            setTestResults(prev => [testResult, ...prev.slice(0, 9)]); // Keep last 10 results

            toast({
                title: "Routing Test Completed",
                description: `Routed to ${result.districtId} with ${result.confidence} confidence using ${result.method}`,
            });

        } catch (error) {
            toast({
                title: "Routing Test Failed",
                description: error instanceof Error ? error.message : "Unknown error occurred",
                variant: "destructive",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const updateExistingIssues = async () => {
        setBatchUpdateStatus('processing');
        setUpdateProgress(0);

        try {
            // Simulate progress updates
            const progressInterval = setInterval(() => {
                setUpdateProgress(prev => {
                    if (prev >= 90) {
                        clearInterval(progressInterval);
                        return prev;
                    }
                    return prev + Math.random() * 10;
                });
            }, 500);

            const updatedCount = await locationRouter.updateExistingIssuesWithRouting();

            clearInterval(progressInterval);
            setUpdateProgress(100);
            setBatchUpdateStatus('completed');

            toast({
                title: "Batch Update Completed",
                description: `Successfully updated ${updatedCount} issues with routing information`,
            });

            // Refresh stats
            await loadRoutingStats();

        } catch (error) {
            setBatchUpdateStatus('idle');
            setUpdateProgress(0);
            toast({
                title: "Batch Update Failed",
                description: error instanceof Error ? error.message : "Unknown error occurred",
                variant: "destructive",
            });
        }
    };

    const getConfidenceBadgeColor = (confidence: string) => {
        switch (confidence) {
            case 'high': return 'bg-green-500';
            case 'medium': return 'bg-yellow-500';
            case 'low': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };

    const getMethodIcon = (method: string) => {
        switch (method) {
            case 'pincode': return <MapPin className="w-4 h-4" />;
            case 'geocoding': return <Navigation className="w-4 h-4" />;
            case 'address_parsing': return <AlertCircle className="w-4 h-4" />;
            case 'fallback': return <Clock className="w-4 h-4" />;
            default: return <MapPin className="w-4 h-4" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Issues</p>
                                <p className="text-2xl font-bold">{routingStats.totalIssues}</p>
                            </div>
                            <Users className="w-8 h-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Routed Issues</p>
                                <p className="text-2xl font-bold text-green-600">{routingStats.routedIssues}</p>
                            </div>
                            <CheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Unrouted Issues</p>
                                <p className="text-2xl font-bold text-red-600">{routingStats.unroutedIssues}</p>
                            </div>
                            <AlertCircle className="w-8 h-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">High Confidence</p>
                                <p className="text-2xl font-bold text-blue-600">{routingStats.highConfidence}</p>
                            </div>
                            <Navigation className="w-8 h-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Location Testing */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        Test Location Routing
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                placeholder="Enter full address with pincode"
                                value={testAddress}
                                onChange={(e) => setTestAddress(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="lat">Latitude</Label>
                            <Input
                                id="lat"
                                type="number"
                                step="any"
                                placeholder="22.4829383"
                                value={testLat}
                                onChange={(e) => setTestLat(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="lng">Longitude</Label>
                            <Input
                                id="lng"
                                type="number"
                                step="any"
                                placeholder="88.3691371"
                                value={testLng}
                                onChange={(e) => setTestLng(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                    </div>

                    <Button
                        onClick={testLocationRouting}
                        disabled={isProcessing}
                        className="w-full md:w-auto"
                    >
                        {isProcessing ? 'Testing...' : 'Test Routing'}
                    </Button>

                    {/* Test Results */}
                    {testResults.length > 0 && (
                        <div className="mt-6">
                            <h4 className="font-medium mb-3">Recent Test Results</h4>
                            <div className="space-y-3">
                                {testResults.map((test, index) => (
                                    <div key={index} className="border rounded-lg p-3">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-600 mb-1">{test.input.address}</p>
                                                <p className="text-xs text-gray-500">
                                                    {test.input.lat}, {test.input.lng}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge className={getConfidenceBadgeColor(test.result.confidence)}>
                                                    {test.result.confidence}
                                                </Badge>
                                                <div className="flex items-center gap-1">
                                                    {getMethodIcon(test.result.method)}
                                                    <span className="text-xs">{test.result.method}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-sm">
                                            <span className="font-medium">Routed to:</span> {test.result.stateId} → {test.result.districtId}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Batch Operations */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Navigation className="w-5 h-5" />
                        Batch Operations
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <h4 className="font-medium">Update Existing Issues</h4>
                            <p className="text-sm text-gray-600">
                                Add routing information to existing issues that don't have state/district assignments
                            </p>
                        </div>
                        <Button
                            onClick={updateExistingIssues}
                            disabled={batchUpdateStatus === 'processing'}
                            variant={batchUpdateStatus === 'completed' ? 'outline' : 'default'}
                        >
                            {batchUpdateStatus === 'processing' ? 'Processing...' :
                                batchUpdateStatus === 'completed' ? 'Completed' : 'Start Update'}
                        </Button>
                    </div>

                    {batchUpdateStatus === 'processing' && (
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${updateProgress}%` }}
                            ></div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Button variant="outline" onClick={() => {
                        setTestAddress('null, Kolkata, West Bengal 700047, India');
                        setTestLat('22.4829383');
                        setTestLng('88.3691371');
                    }}>
                        Load Sample Kolkata Address
                    </Button>

                    <Button variant="outline" onClick={() => {
                        setTestAddress('Howrah Station, Howrah, West Bengal 711101, India');
                        setTestLat('22.5804');
                        setTestLng('88.3299');
                    }}>
                        Load Sample Howrah Address
                    </Button>

                    <Button variant="outline" onClick={loadRoutingStats}>
                        Refresh Statistics
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

export default LocationRoutingManager;