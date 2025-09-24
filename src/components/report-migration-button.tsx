'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { useReportMigration } from '@/hooks/use-report-migration';

interface ReportMigrationButtonProps {
    districtId?: string;
    onMigrationComplete?: () => void;
}

export function ReportMigrationButton({ districtId, onMigrationComplete }: ReportMigrationButtonProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { migrationStatus, runMigration } = useReportMigration();

    const handleStartMigration = async () => {
        const result = await runMigration(districtId);

        if (result.success && onMigrationComplete) {
            setTimeout(() => {
                onMigrationComplete();
                setIsDialogOpen(false);
            }, 2000);
        }
    };

    return (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Migrate Reports
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Report Location Migration
                    </DialogTitle>
                    <DialogDescription>
                        This will automatically assign district and state information to reports that don't have location routing data.
                        {districtId && (
                            <div className="mt-2">
                                <Badge variant="secondary">Filtering for district: {districtId}</Badge>
                            </div>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {!migrationStatus.isRunning && migrationStatus.totalProcessed === 0 && (
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                This process will scan for reports without district assignments and automatically assign them based on their location data (address, coordinates, pincode).
                            </AlertDescription>
                        </Alert>
                    )}

                    {migrationStatus.isRunning && (
                        <div className="space-y-3">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Progress</span>
                                    <span>{migrationStatus.progress}%</span>
                                </div>
                                <Progress value={migrationStatus.progress} className="w-full" />
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="space-y-1">
                                    <div className="text-muted-foreground">Found</div>
                                    <div className="font-medium">{migrationStatus.totalFound}</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-muted-foreground">Processed</div>
                                    <div className="font-medium">{migrationStatus.totalProcessed}</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-muted-foreground">Updated</div>
                                    <div className="font-medium text-green-600">{migrationStatus.totalUpdated}</div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-muted-foreground">Errors</div>
                                    <div className="font-medium text-red-600">{migrationStatus.errors}</div>
                                </div>
                            </div>

                            <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                                {migrationStatus.lastUpdate}
                            </div>
                        </div>
                    )}

                    {!migrationStatus.isRunning && migrationStatus.totalProcessed > 0 && (
                        <Alert>
                            <CheckCircle className="h-4 w-4" />
                            <AlertDescription>
                                Migration completed! Updated {migrationStatus.totalUpdated} reports.
                                {migrationStatus.errors > 0 && ` ${migrationStatus.errors} errors occurred.`}
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="flex justify-end gap-2">
                        {!migrationStatus.isRunning ? (
                            <>
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleStartMigration}>
                                    Start Migration
                                </Button>
                            </>
                        ) : (
                            <Button disabled>
                                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                Running Migration...
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}