import { useEffect, useState } from 'react';

import {
    LOCATION_SELECTED_EVENT,
    SELECTED_LOCATION_KEY,
    getSelectedLocation,
} from '@/lib/selected-location';

import type { Location } from '@/types/location';

export function useSelectedLocation() {
    const [location, setLocation] = useState<Location>(getSelectedLocation);

    useEffect(() => {
        function handleLocationChange(event: Event) {
            const customEvent = event as CustomEvent<Location>;

            setLocation(customEvent.detail);
        }

        function handleStorageChange(event: StorageEvent) {
            if (event.key === SELECTED_LOCATION_KEY) {
                setLocation(getSelectedLocation());
            }
        }

        window.addEventListener(LOCATION_SELECTED_EVENT, handleLocationChange);

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener(
                LOCATION_SELECTED_EVENT,
                handleLocationChange,
            );

            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    return location;
}
