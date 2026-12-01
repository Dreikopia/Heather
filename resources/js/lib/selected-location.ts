import type { Location } from '@/types/location';

export const SELECTED_LOCATION_KEY = 'heather:selected-location';

export const LOCATION_SELECTED_EVENT = 'heather:location-selected';

export const DEFAULT_LOCATION: Location = {
    name: 'Manila',
    country: 'PH',
    lat: 14.5995,
    lon: 120.9842,
};

/**
 * Read the saved location, or `null` when the user has never picked one.
 */
export function getStoredLocation(): Location | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const savedLocation = localStorage.getItem(SELECTED_LOCATION_KEY);

    if (!savedLocation) {
        return null;
    }

    try {
        return JSON.parse(savedLocation) as Location;
    } catch {
        localStorage.removeItem(SELECTED_LOCATION_KEY);

        return null;
    }
}

export function getSelectedLocation(): Location {
    return getStoredLocation() ?? DEFAULT_LOCATION;
}

/**
 * Persist a location and notify every mounted `useSelectedLocation` consumer.
 */
export function saveSelectedLocation(location: Location): void {
    if (typeof window === 'undefined') {
        return;
    }

    localStorage.setItem(SELECTED_LOCATION_KEY, JSON.stringify(location));

    window.dispatchEvent(
        new CustomEvent(LOCATION_SELECTED_EVENT, { detail: location }),
    );
}
