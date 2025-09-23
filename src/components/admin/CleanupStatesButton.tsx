'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cleanupAndReseedStates } from '@/lib/state-cleanup';

interface CleanupStatesButtonProps {
    className?: string;
}

export default function CleanupStatesButton({ className }: CleanupStatesButtonProps) {
    const [isLoading, setIsLoading] = useState(false);

    const handleCleanupStates = async () => {
        setIsLoading(true);

        try {
            toast({
                title: "Starting State Cleanup",
                description: "Cleaning up auto-generated state IDs and creating clean ones...",
            });

            const result = await cleanupAndReseedStates();

            if (result.success) {
                toast({
                    title: "State Cleanup Successful",
                    description: result.message,
                });
            } else {
                toast({
                    title: "State Cleanup Failed",
                    description: result.message,
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error during state cleanup:', error);
            toast({
                title: "State Cleanup Failed",
                description: error instanceof Error ? error.message : "An unexpected error occurred",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button
            onClick={handleCleanupStates}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className={className}
        >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Cleaning Up...' : 'Fix State IDs'}
        </Button>
    );
}