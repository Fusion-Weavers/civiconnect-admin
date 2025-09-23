'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { simpleStateCleanup } from '@/lib/simple-state-cleanup';

export default function SimpleStateCleanupButton() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleCleanup = async () => {
        setIsLoading(true);
        setResult(null);

        try {
            const cleanupResult = await simpleStateCleanup();
            setResult(cleanupResult);
        } catch (error) {
            setResult({
                success: false,
                message: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <Button
                onClick={handleCleanup}
                disabled={isLoading}
                className="w-full"
                variant="outline"
            >
                {isLoading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                )}
                {isLoading ? 'Cleaning up...' : 'Simple State Cleanup'}
            </Button>

            {result && (
                <div className={`p-4 rounded-lg flex items-start space-x-2 ${result.success
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-red-50 border border-red-200'
                    }`}>
                    {result.success ? (
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    ) : (
                        <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    )}
                    <div>
                        <h4 className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'
                            }`}>
                            {result.success ? 'Simple State Cleanup Successful' : 'Simple State Cleanup Failed'}
                        </h4>
                        <p className={`text-sm mt-1 ${result.success ? 'text-green-700' : 'text-red-700'
                            }`}>
                            {result.message}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}