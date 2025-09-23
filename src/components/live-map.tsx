
'use client';
import { useState, useEffect } from 'react';
import { Map, Marker } from 'pigeon-maps';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/types';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import Link from 'next/link';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  Reported: 'hsl(var(--chart-2))',
  Assigned: 'hsl(var(--chart-5))',
  'In Progress': 'hsl(var(--chart-4))',
  Completed: 'hsl(var(--chart-6))',
  Verified: 'hsl(var(--chart-3))',
  Resolved: 'hsl(var(--chart-3))',
  Closed: 'hsl(var(--muted))',
};

const statusStyles: Record<IssueStatus, string> = {
  Reported: 'bg-blue-50 text-blue-800 border-2 dark:bg-blue-900/30 dark:text-blue-300 border-blue-400',
  Assigned: 'bg-purple-50 text-purple-800 border-2 dark:bg-purple-900/30 dark:text-purple-300 border-purple-400',
  'In Progress': 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-2 border-yellow-400',
  Completed: 'bg-orange-50 text-orange-800 border-2 dark:bg-orange-900/30 dark:text-orange-300 border-orange-400',
  Verified: 'bg-green-50 text-green-800 border-2 dark:bg-green-900/30 dark:text-green-300 border-green-400',
  Resolved: 'bg-emerald-50 text-emerald-800 border-2 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-400',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 border-gray-400',
};

const getCategoryName = (category: any): IssueCategory => {
  if (typeof category === 'string') {
    return category;
  }
  if (typeof category === 'object' && category !== null && category.main) {
    return category.main;
  }
  return 'other';
};


export function LiveMap({ issues, loading }: { issues: Issue[]; loading: boolean }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [center, setCenter] = useState<[number, number]>([34.0522, -118.2437]); // Default to LA
  const [zoom, setZoom] = useState(11);

  useEffect(() => {
    if (issues.length > 0) {
      const currentIssue = issues[currentIndex];
      setCenter([currentIssue.location.lat, currentIssue.location.lng]);
      setZoom(14);
    }
  }, [currentIndex, issues]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [issues, currentIndex]);


  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % issues.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + issues.length) % issues.length);
  };

  if (loading) {
    return (
      <div className="relative h-96 w-full">
        <Skeleton className="h-full w-full rounded-lg" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
          <p className="text-white text-lg font-semibold">Loading Map...</p>
        </div>
      </div>
    )
  }

  if (issues.length === 0) {
    return (
      <div className="relative h-96 w-full bg-muted rounded-lg flex flex-col items-center justify-center text-center">
        <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="font-semibold">No Issues to Display</h3>
        <p className="text-sm text-muted-foreground">There are currently no issues with location data to show on the map.</p>
      </div>
    )
  }

  const currentIssue = issues[currentIndex];

  return (
    <div className="space-y-6">
      {/* Modern glassy map card */}
      <div className="relative h-96 w-full rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700 backdrop-blur-md bg-white/70 dark:bg-slate-900/70">
        <Map
          center={center}
          zoom={zoom}
          onBoundsChanged={({ center, zoom }) => {
            setCenter(center);
            setZoom(zoom);
          }}
          attribution={false}
          metaWheelZoom={false}
        >
          {issues.map((issue, index) => (
            <Marker
              key={issue.id}
              width={index === currentIndex ? 48 : 36}
              anchor={[issue.location.lat, issue.location.lng]}
              color={statusColors[issue.status] || 'gray'}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </Map>
      </div>

      {/* Animated info card */}
      <div className="transition-all duration-300 ease-in-out">
        <Card className="mt-2 border-0 shadow-xl bg-gradient-to-br from-white/90 via-blue-50/80 to-blue-100/60 dark:from-slate-900/90 dark:via-slate-800/80 dark:to-slate-900/60">
          <CardHeader className="pb-2">
            <CardTitle className="truncate flex items-center gap-2 text-[1.08rem] font-semibold text-gray-800 dark:text-gray-100">
              <Link href={`/issues/${currentIssue.id}`} className="hover:underline">
                {currentIndex + 1}. {currentIssue.title}
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-base text-gray-700 dark:text-gray-200 space-y-2">
            <div className="flex items-center gap-2 text-[1.08rem] font-medium text-gray-700 dark:text-gray-200">
              <MapPin className="h-4 w-4 text-blue-500 dark:text-blue-300" />
              <span>{currentIssue.location.address || <span className="italic text-gray-400">No address</span>}</span>
            </div>
            <div className="h-1" />
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn(statusStyles[currentIssue.status], 'px-4 py-2 rounded-full text-base font-semibold shadow-sm')}>{currentIssue.status}</Badge>
              <span className="px-3 py-2 rounded-full text-base text-gray-700 dark:text-gray-200 bg-white/60 dark:bg-slate-800/60 shadow-sm border border-gray-200 dark:border-gray-700 tracking-wide capitalize font-medium">
                {getCategoryName(currentIssue.category)}
              </span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between items-center pt-2">
            <Button variant="ghost" size="sm" onClick={handlePrev} className="flex items-center gap-1 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-slate-800/60 transition">
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Prev</span>
            </Button>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {currentIndex + 1} of {issues.length}
            </span>
            <Button variant="ghost" size="sm" onClick={handleNext} className="flex items-center gap-1 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-slate-800/60 transition">
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
