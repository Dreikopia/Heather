import { Location } from "@/types/location";
import { useEffect, useState } from "react";


const STORAGE_KEY = 'heather:selected-location';

const DEFAULT_LOCATION: Location = {
    name: 'Manila',
    country: 'PH',
    lat: 14.5995,
    lon: 120.9842,
};

function getStoredLocation(): Location {
    if (typeof window === 'undefined') {
        return DEFAULT_LOCATION;
    }

    const savedLocation = localStorage.getItem(STORAGE_KEY);

    //Check the if something is saved return to default if there is doesn't
    if (!savedLocation) {
        return DEFAULT_LOCATION;
    }

    // Convert JSON into a JavaScript object
    try {
        return JSON.parse(savedLocation) as Location;
    } catch {
        //handled invalid JSON
        localStorage.removeItem(STORAGE_KEY);
        return DEFAULT_LOCATION;
    }
}


export function useSelectedLocation() {
    const [location, setLocation] = useState<Location>(getStoredLocation);

    useEffect(() => {

        function handleLocationChange(event: Event) {
            const customEvent = event as CustomEvent<Location>;

            setLocation(customEvent.detail);
        }

        function handleStorageChange(event: StorageEvent) {
            if (event.key === STORAGE_KEY) {
                setLocation(getStoredLocation());
            }
        }

        window.addEventListener(
            'heather:location-selected',
            handleLocationChange,
        );

        window.addEventListener(
            'storage',
            handleStorageChange
        );

        return () => {
            window.removeEventListener(
                'heather:location-selected',
                handleLocationChange,
            );

            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    return location;
}