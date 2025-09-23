import { useState, useCallback } from 'react';
import { LocationRoutingService, RouteResult, LocationInfo } from '@/lib/location-routing-service';

export function useLocationRouting() {
    const [isRouting, setIsRouting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const locationRouter = new LocationRoutingService();

    const routeLocation = useCallback(async (location: LocationInfo): Promise<RouteResult | null> => {
        setIsRouting(true);
        setError(null);

        try {
            const result = await locationRouter.routeLocation(location);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to route location';
            setError(errorMessage);
            return null;
        } finally {
            setIsRouting(false);
        }
    }, []);

    const autoAssignIssue = useCallback(async (
        issueId: string,
        location: LocationInfo,
        category: { main: string; sub: string }
    ) => {
        setIsRouting(true);
        setError(null);

        try {
            const result = await locationRouter.autoAssignIssue(issueId, location, category);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to auto-assign issue';
            setError(errorMessage);
            return null;
        } finally {
            setIsRouting(false);
        }
    }, []);

    const getIssuesForState = useCallback(async (stateId: string, status?: string) => {
        try {
            return await locationRouter.getIssuesForState(stateId, status);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch state issues';
            setError(errorMessage);
            return [];
        }
    }, []);

    const getIssuesForDistrict = useCallback(async (districtId: string, status?: string) => {
        try {
            return await locationRouter.getIssuesForDistrict(districtId, status);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch district issues';
            setError(errorMessage);
            return [];
        }
    }, []);

    const updateExistingIssues = useCallback(async () => {
        setIsRouting(true);
        setError(null);

        try {
            const count = await locationRouter.updateExistingIssuesWithRouting();
            return count;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update existing issues';
            setError(errorMessage);
            return 0;
        } finally {
            setIsRouting(false);
        }
    }, []);

    return {
        routeLocation,
        autoAssignIssue,
        getIssuesForState,
        getIssuesForDistrict,
        updateExistingIssues,
        isRouting,
        error,
        clearError: () => setError(null)
    };
}

export default useLocationRouting;