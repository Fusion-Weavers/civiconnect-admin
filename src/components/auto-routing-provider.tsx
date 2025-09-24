'use client';

import { useAutoRouting } from '@/hooks/use-auto-routing';

/**
 * Client-side component that provides automatic routing for new reports
 */
export function AutoRoutingProvider() {
    useAutoRouting();
    return null; // This component doesn't render anything
}