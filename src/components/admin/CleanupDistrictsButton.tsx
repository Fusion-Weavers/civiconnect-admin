'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cleanupAndReseedDistricts } from '@/lib/district-cleanup';

interface CleanupDistrictsButtonProps {
    className?: string;
}

export default function CleanupDistrictsButton({ className }: CleanupDistrictsButtonProps) {
    const [isLoading, setIsLoading] = useState(false);

    const handleCleanupDistricts = async () => {
        setIsLoading(true);

        try {
            toast({
                title: "Starting District Cleanup",
                description: "Cleaning up auto-generated district IDs and creating clean ones...",
            });

            const result = await cleanupAndReseedDistricts();

            if (result.success) {
                toast({
                    title: "District Cleanup Successful",
                    description: result.message,
                });
            } else {
                toast({
                    title: "District Cleanup Failed",
                    description: result.message,
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error during district cleanup:', error);
            toast({
                title: "District Cleanup Failed",
                description: error instanceof Error ? error.message : "An unexpected error occurred",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button
            onClick={handleCleanupDistricts}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className={className}
        >
            <MapPin className={`mr-2 h-4 w-4 ${isLoading ? 'animate-pulse' : ''}`} />
            {isLoading ? 'Cleaning Up...' : 'Fix District IDs'}
        </Button>
    );
}