"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Users, Loader2 } from 'lucide-react';
import { seedDistrictOfficers } from '@/scripts/seed-district-officers-wb';

export function SeedDistrictOfficersButton() {
  const [isSeeding, setIsSeeding] = useState(false);
  const { toast } = useToast();

  const handleSeedDistrictOfficers = async () => {
    setIsSeeding(true);

    try {
      console.log('🌱 Starting District Officers seeding process...');

      toast({
        title: "Seeding Started",
        description: "Starting to seed West Bengal district officers...",
      });

      // Run the seeding process
      await seedDistrictOfficers();

      toast({
        title: "Seeding Completed",
        description: "All West Bengal district officers have been successfully seeded!",
      });

      console.log('🎉 District Officers seeding completed!');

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

  return (
    <Button
      onClick={handleSeedDistrictOfficers}
      disabled={isSeeding}
      variant="outline"
      size="sm"
    >
      {isSeeding ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Seeding WB Districts...
        </>
      ) : (
        <>
          <Users className="mr-2 h-4 w-4" />
          Seed WB District Officers
        </>
      )}
    </Button>
  );
}