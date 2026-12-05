import { useEffect, useRef, useState } from 'react';

import mapboxgl, {
    type Map as MapboxMap,
    type Marker as MapboxMarker,
} from 'mapbox-gl';

import { useAppearance } from '@/hooks/use-appearance';

import type { Location } from '@/types/location';

interface WeatherMapProps {
    location: Location;
}

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const MARKER_DOT_CLASS =
    'size-3 rounded-full bg-primary ring-4 ring-primary/20';

const MARKER_LABEL_CLASS =
    'mt-1 block max-w-[150px] truncate rounded-sm border border-border bg-background/90 px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground backdrop-blur-sm';

function formatCoordinate(
    value: number,
    positive: string,
    negative: string,
): string {
    return `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}`;
}

export function WeatherMap({ location }: WeatherMapProps) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);

    const mapRef = useRef<MapboxMap | null>(null);

    const markerRef = useRef<MapboxMarker | null>(null);

    const markerLabelRef = useRef<HTMLSpanElement | null>(null);

    const initialLocationRef = useRef(location);

    const { resolvedAppearance } = useAppearance();

    const [isLoaded, setIsLoaded] = useState(false);

    const [mapError, setMapError] = useState<string | null>(null);

    const isDark = resolvedAppearance === 'dark';

    // Initialize the map once.
    useEffect(() => {
        if (!mapContainerRef.current || !MAPBOX_TOKEN) {
            return;
        }

        const initialLocation = initialLocationRef.current;

        const map = new mapboxgl.Map({
            accessToken: MAPBOX_TOKEN,
            container: mapContainerRef.current,
            style: 'mapbox://styles/mapbox/standard',
            center: [initialLocation.lon, initialLocation.lat],
            zoom: 10,
            config: {
                basemap: {
                    lightPreset: document.documentElement.classList.contains(
                        'dark',
                    )
                        ? 'night'
                        : 'day',
                    show3dObjects: false,
                    showPlaceLabels: true,
                    showPointOfInterestLabels: false,
                    showRoadLabels: false,
                    showTransitLabels: false,
                },
            },
        });

        mapRef.current = map;

        map.addControl(
            new mapboxgl.NavigationControl({ showCompass: false }),
            'top-right',
        );

        const markerElement = document.createElement('div');
        markerElement.className =
            'pointer-events-none flex flex-col items-center';

        const markerDot = document.createElement('span');
        markerDot.className = MARKER_DOT_CLASS;

        const markerLabel = document.createElement('span');
        markerLabel.className = MARKER_LABEL_CLASS;
        markerLabel.textContent = initialLocation.name;

        markerElement.append(markerDot, markerLabel);

        markerLabelRef.current = markerLabel;

        const marker = new mapboxgl.Marker({
            element: markerElement,
            anchor: 'top',
        })
            .setLngLat([initialLocation.lon, initialLocation.lat])
            .addTo(map);

        markerRef.current = marker;

        map.on('load', () => {
            setMapError(null);
            setIsLoaded(true);
        });

        map.on('style.load', () => {
            map.setConfigProperty(
                'basemap',
                'lightPreset',
                document.documentElement.classList.contains('dark')
                    ? 'night'
                    : 'day',
            );
        });

        map.on('error', (event) => {
            if (!map.loaded()) {
                setMapError(
                    event.error?.message ?? 'The map could not be loaded.',
                );
            }
        });

        return () => {
            marker.remove();
            map.remove();

            mapRef.current = null;
            markerRef.current = null;
            markerLabelRef.current = null;
        };
    }, []);

    // Keep the basemap lighting in sync with the app theme.
    useEffect(() => {
        const map = mapRef.current;

        if (!map || !map.isStyleLoaded()) {
            return;
        }

        map.setConfigProperty(
            'basemap',
            'lightPreset',
            isDark ? 'night' : 'day',
        );
    }, [isDark]);

    // Follow the selected location without rebuilding the map.
    useEffect(() => {
        const map = mapRef.current;
        const marker = markerRef.current;

        if (!map || !marker) {
            return;
        }

        const coordinates: [number, number] = [location.lon, location.lat];

        marker.setLngLat(coordinates);

        if (markerLabelRef.current) {
            markerLabelRef.current.textContent = location.name;
        }

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (reducedMotion) {
            map.jumpTo({ center: coordinates, zoom: 10 });

            return;
        }

        map.flyTo({
            center: coordinates,
            zoom: 10,
            essential: true,
        });
    }, [location.lat, location.lon, location.name]);

    const coordinates = `${formatCoordinate(location.lat, 'N', 'S')}, ${formatCoordinate(location.lon, 'E', 'W')}`;

    return (
        <div
            role="region"
            aria-label={`Map of ${location.name}`}
            className="relative h-[200px] w-full overflow-hidden rounded-lg border bg-muted lg:h-full lg:min-h-[220px]"
        >
            {MAPBOX_TOKEN ? (
                <>
                    <div ref={mapContainerRef} className="h-full w-full" />

                    <div className="pointer-events-none absolute top-3 left-3 rounded-sm border border-border bg-background/85 px-2 py-1 font-mono text-[11px] text-muted-foreground tabular-nums backdrop-blur-sm">
                        {coordinates}
                    </div>

                    {!isLoaded && !mapError && (
                        <div
                            aria-live="polite"
                            className="absolute inset-0 flex items-center justify-center bg-muted/80 backdrop-blur-sm"
                        >
                            <p className="text-xs text-muted-foreground">
                                Loading map…
                            </p>
                        </div>
                    )}

                    {mapError && (
                        <div
                            aria-live="polite"
                            className="absolute inset-0 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
                        >
                            <div className="max-w-[260px] rounded-md border border-border bg-background/95 p-3 text-center">
                                <p className="text-xs font-medium text-destructive">
                                    Map unavailable
                                </p>

                                <p className="mt-1 text-[11px] text-muted-foreground">
                                    {mapError}
                                </p>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="flex h-full items-center justify-center p-6">
                    <p className="text-center text-xs text-muted-foreground">
                        Map unavailable. Add a Mapbox token to{' '}
                        <span className="font-mono">VITE_MAPBOX_TOKEN</span>.
                    </p>
                </div>
            )}
        </div>
    );
}
