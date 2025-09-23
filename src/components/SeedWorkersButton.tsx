import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { seedWestBengalWorkers } from '@/scripts/seed-workers-wb';

interface SeedWorkersButtonProps {
    className?: string;
}

export function SeedWorkersButton({ className }: SeedWorkersButtonProps) {
    const [isSeeding, setIsSeeding] = useState(false);
    const [seedingComplete, setSeedingComplete] = useState(false);
    const { toast } = useToast();

    const handleSeedWorkers = async () => {
        setIsSeeding(true);
        setSeedingComplete(false);

        try {
            console.log('🚀 Starting worker seeding process...');

            // Call the seeding function
            await seedWestBengalWorkers();

            setSeedingComplete(true);
            toast({
                title: "Workers with Auth Seeded Successfully! 🎉",
                description: "12 West Bengal workers created with Firebase Auth accounts. Workers can now login with their emails (Password: Worker@123). Check console for details.",
            });

        } catch (error: any) {
            console.error('Worker seeding failed:', error);
            toast({
                variant: "destructive",
                title: "Worker Seeding Failed",
                description: error.message || "An error occurred while seeding workers. Check the console for details.",
            });
        } finally {
            setIsSeeding(false);
        }
    };

    return (
        <Button
            onClick={handleSeedWorkers}
            disabled={isSeeding}
            variant={seedingComplete ? "outline" : "default"}
            className={className}
        >
            {isSeeding ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Seeding Workers...
                </>
            ) : seedingComplete ? (
                <>
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                    Workers Seeded ✓
                </>
            ) : (
                <>
                    <Users className="mr-2 h-4 w-4" />
                    Seed WB Workers + Auth
                </>
            )}
        </Button>
    );
}