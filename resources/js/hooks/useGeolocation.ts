import { useCallback, useState } from 'react';

import type { Coordinates } from '@/types/location';

const GEOLOCATION_OPTIONS: PositionOptions = {
    enableHighAccuracy: false,
    timeout: 10000,
    maximumAge: 60000,
};

function errorMessage(error: GeolocationPositionError): string {
    switch (error.code) {
        case error.PERMISSION_DENIED:
            return 'Location permission was denied.';

        case error.POSITION_UNAVAILABLE:
            return 'Location information is unavailable.';

        case error.TIMEOUT:
            return 'Location request timed out.';

        default:
            return 'Something went wrong.';
    }
}

export function useGeolocation() {
    const [coordinates, setCoordinates] = useState<Coordinates | null>(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const getLocation = useCallback((): Promise<Coordinates> => {
        return new Promise((resolve, reject) => {
            if (!window.isSecureContext) {
                const message = 'Location needs a secure (HTTPS) connection.';

                setError(message);
                reject(new Error(message));

                return;
            }

            if (!navigator.geolocation) {
                const message = 'Geolocation is not supported by your browser.';

                setError(message);
                reject(new Error(message));

                return;
            }

            setLoading(true);
            setError(null);

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;

                    const nextCoordinates: Coordinates = {
                        lat: latitude,
                        lon: longitude,
                    };

                    setCoordinates(nextCoordinates);
                    setLoading(false);
                    resolve(nextCoordinates);
                },

                (positionError) => {
                    const message = errorMessage(positionError);

                    setError(message);
                    setLoading(false);
                    reject(new Error(message));
                },

                GEOLOCATION_OPTIONS,
            );
        });
    }, []);

    return {
        coordinates,
        loading,
        error,
        getLocation,
    };
}
