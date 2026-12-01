import { useCallback, useEffect, useRef } from 'react';

import { toast } from 'sonner';

import { useGeolocation } from '@/hooks/useGeolocation';

import {
    getStoredLocation,
    saveSelectedLocation,
} from '@/lib/selected-location';

import { reverseGeocode } from '@/services/weather.service';

export function useCurrentLocation() {
    const { getLocation, loading, error } = useGeolocation();

    const hasRequested = useRef(false);

    const locate = useCallback(async () => {
        const coordinates = await getLocation().catch((cause) => {
            toast.error(
                cause instanceof Error
                    ? cause.message
                    : 'Unable to determine your location.',
            );

            return null;
        });

        if (!coordinates) {
            return;
        }

        try {
            saveSelectedLocation(await reverseGeocode(coordinates));
        } catch {
            // Keep the coordinates even when the place name lookup fails.
            saveSelectedLocation({
                name: 'My location',
                country: '',
                lat: coordinates.lat,
                lon: coordinates.lon,
            });
        }
    }, [getLocation]);

    // Ask once on first visit, when the user has never picked a location.
    useEffect(() => {
        if (
            hasRequested.current ||
            !window.isSecureContext ||
            getStoredLocation()
        ) {
            return;
        }

        hasRequested.current = true;

        void locate();
    }, [locate]);

    return { locate, loading, error };
}
