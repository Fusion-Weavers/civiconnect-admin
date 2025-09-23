'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Loader2, Wrench } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { fixMissingUids, checkMissingUids } from '@/lib/fix-auth-uids';

export function FixAuthButton() {
    const [isChecking, setIsChecking] = useState(false);
    const [isFixing, setIsFixing] = useState(false);
    const [checkResults, setCheckResults] = useState<{ cleanIdUsers: any[], missingUids: any[] } | null>(null);

    const handleCheckUids = async () => {
        setIsChecking(true);
        try {
            const results = await checkMissingUids();
            setCheckResults(results);

            if (results.missingUids.length === 0) {
                toast({
                    title: "All Users Have UIDs",
                    description: `Checked ${results.cleanIdUsers.length} clean ID users - all have UIDs set correctly.`,
                });
            } else {
                toast({
                    title: "Missing UIDs Found",
                    description: `Found ${results.missingUids.length} users missing UID fields out of ${results.cleanIdUsers.length} clean ID users.`,
                    variant: "destructive",
                });
            }
        } catch (error) {
            toast({
                title: "Check Failed",
                description: error instanceof Error ? error.message : "Failed to check UIDs",
                variant: "destructive",
            });
        } finally {
            setIsChecking(false);
        }
    };

    const handleFixUids = async () => {
        setIsFixing(true);
        try {
            const result = await fixMissingUids();

            if (result.success) {
                toast({
                    title: "UID Fix Successful",
                    description: result.message,
                });

                // Refresh the check results
                const updatedResults = await checkMissingUids();
                setCheckResults(updatedResults);
            } else {
                toast({
                    title: "UID Fix Failed",
                    description: result.message,
                    variant: "destructive",
                });
            }
        } catch (error) {
            toast({
                title: "Fix Failed",
                description: error instanceof Error ? error.message : "Failed to fix UIDs",
                variant: "destructive",
            });
        } finally {
            setIsFixing(false);
        }
    };

    return (
        <Card className="border-red-200 bg-red-50">
            <CardHeader>
                <CardTitle className="flex items-center text-lg text-red-800">
                    <Wrench className="h-5 w-5 mr-2" />
                    Fix Authentication Issue
                </CardTitle>
                <CardDescription className="text-red-700">
                    Fix missing UID fields that prevent users with clean IDs from logging in
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="text-sm text-red-700 space-y-2">
                        <p>
                            <strong>Issue:</strong> Users with clean IDs like "AN_admin_user" can't login because they're missing the `uid` field
                        </p>
                        <p>
                            <strong>Solution:</strong> Find and populate missing UID fields by matching with Firebase Auth UIDs
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={handleCheckUids}
                            disabled={isChecking || isFixing}
                            variant="outline"
                            size="sm"
                        >
                            {isChecking ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Checking...
                                </>
                            ) : (
                                <>
                                    <AlertTriangle className="mr-2 h-4 w-4" />
                                    Check UIDs
                                </>
                            )}
                        </Button>

                        {checkResults && checkResults.missingUids.length > 0 && (
                            <Button
                                onClick={handleFixUids}
                                disabled={isChecking || isFixing}
                                variant="default"
                                size="sm"
                            >
                                {isFixing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Fixing...
                                    </>
                                ) : (
                                    <>
                                        <Wrench className="mr-2 h-4 w-4" />
                                        Fix Missing UIDs
                                    </>
                                )}
                            </Button>
                        )}
                    </div>

                    {checkResults && (
                        <div className="mt-4 p-3 bg-white rounded-lg border">
                            <h4 className="font-medium text-sm mb-2">Check Results:</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <span>Clean ID Users Found:</span>
                                    <Badge variant="secondary">{checkResults.cleanIdUsers.length}</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Missing UIDs:</span>
                                    <Badge variant={checkResults.missingUids.length > 0 ? "destructive" : "default"}>
                                        {checkResults.missingUids.length}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Users with UIDs:</span>
                                    <Badge variant="default">
                                        {checkResults.cleanIdUsers.length - checkResults.missingUids.length}
                                    </Badge>
                                </div>
                            </div>

                            {checkResults.missingUids.length > 0 && (
                                <div className="mt-3 p-2 bg-red-50 rounded border border-red-200">
                                    <h5 className="text-xs font-medium text-red-800 mb-1">Users Missing UIDs:</h5>
                                    <div className="space-y-1">
                                        {checkResults.missingUids.slice(0, 5).map((user, index) => (
                                            <div key={index} className="text-xs text-red-700">
                                                {user.id} ({user.email})
                                            </div>
                                        ))}
                                        {checkResults.missingUids.length > 5 && (
                                            <div className="text-xs text-red-600">
                                                ... and {checkResults.missingUids.length - 5} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {checkResults.missingUids.length === 0 && checkResults.cleanIdUsers.length > 0 && (
                                <div className="mt-3 p-2 bg-green-50 rounded border border-green-200 flex items-center">
                                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                                    <span className="text-sm text-green-800">All clean ID users have UIDs set correctly!</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}