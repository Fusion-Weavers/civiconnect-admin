import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { cleanupAndReseedStates } from '@/scripts/cleanup-and-reseed-states';

interface CleanupStatesButtonProps {
    className?: string;
}

export function CleanupStatesButton({ className }: CleanupStatesButtonProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [cleanupComplete, setCleanupComplete] = useState(false);
    const { toast } = useToast();

    const handleCleanupStates = async () => {
        setIsProcessing(true);
        setCleanupComplete(false);

        try {
            console.log('🚀 Starting state cleanup and reseed process...');

            // Call the cleanup and reseed function
            await cleanupAndReseedStates();

            setCleanupComplete(true);
            toast({
                title: "States Cleaned Up Successfully! 🎉",
                description: "All states now have clean IDs like 'WB_admin', 'TN_admin', etc. Check the console for detailed results.",
            });

        } catch (error: any) {
            console.error('State cleanup failed:', error);
            toast({
                variant: "destructive",
                title: "State Cleanup Failed",
                description: error.message || "An error occurred during cleanup. Check the console for details.",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Button
            onClick={handleCleanupStates}
            disabled={isProcessing}
            variant={cleanupComplete ? "outline" : "destructive"}
            className={className}
        >
            {isProcessing ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cleaning Up...
                </>
            ) : cleanupComplete ? (
                <>
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                    Cleanup Complete ✓
                </>
            ) : (
                <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Fix State IDs
                </>
            )}
        </Button>
    );
}