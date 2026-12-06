import { useEffect, useState } from 'react';

import { Clock, LoaderCircle, MapPin, Search, X } from 'lucide-react';

import { searchLocations } from '@/services/weather-service';

import { saveSelectedLocation } from '@/lib/selected-location';

import type { Location } from '@/types/location';

import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

const RECENT_SEARCHES_KEY = 'heather:recent-searches';

const IS_MAC =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function LocationSearch() {
    const [open, setOpen] = useState(false);

    const [query, setQuery] = useState('');

    const [locations, setLocations] = useState<Location[]>([]);

    const [recentSearches, setRecentSearches] = useState<Location[]>([]);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [activeIndex, setActiveIndex] = useState(0);

    // Load recent searches
    useEffect(() => {
        const saved = localStorage.getItem(RECENT_SEARCHES_KEY);

        if (saved) {
            try {
                setRecentSearches(JSON.parse(saved));
            } catch {
                localStorage.removeItem(RECENT_SEARCHES_KEY);
            }
        }
    }, []);

    // Keyboard shortcut
    useEffect(() => {
        function handleShortcut(event: KeyboardEvent) {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setOpen(true);
            }
        }

        window.addEventListener('keydown', handleShortcut);

        return () => {
            window.removeEventListener('keydown', handleShortcut);
        };
    }, []);

    // Search locations
    useEffect(() => {
        const trimmedQuery = query.trim();

        if (trimmedQuery.length < 2) {
            setLocations([]);
            setLoading(false);
            setError(null);
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError(null);

                const results = await searchLocations(trimmedQuery);

                if (!cancelled) {
                    setLocations(results);
                    setActiveIndex(0);
                }
            } catch {
                if (!cancelled) {
                    setError('Unable to search locations. Please try again.');
                    setLocations([]);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    // Select a location
    function selectLocation(location: Location) {
        const updatedRecent = [
            location,
            ...recentSearches.filter(
                (item) =>
                    item.lat !== location.lat || item.lon !== location.lon,
            ),
        ].slice(0, 5);

        setRecentSearches(updatedRecent);

        localStorage.setItem(
            RECENT_SEARCHES_KEY,
            JSON.stringify(updatedRecent),
        );

        saveSelectedLocation(location);

        setOpen(false);
        setQuery('');
        setLocations([]);
    }

    // Keyboard navigation
    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        const items = query.trim() ? locations : recentSearches;

        if (event.key === 'ArrowDown') {
            event.preventDefault();

            setActiveIndex((previous) =>
                Math.min(previous + 1, items.length - 1),
            );
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();

            setActiveIndex((previous) => Math.max(previous - 1, 0));
        }

        if (event.key === 'Enter' && items[activeIndex]) {
            event.preventDefault();
            selectLocation(items[activeIndex]);
        }
    }

    function removeRecentSearch(location: Location, event: React.MouseEvent) {
        event.stopPropagation();

        const updatedRecent = recentSearches.filter(
            (item) => item.lat !== location.lat || item.lon !== location.lon,
        );
        
        setRecentSearches(updatedRecent);
        localStorage.setItem(
            RECENT_SEARCHES_KEY,
            JSON.stringify(updatedRecent),
        );

        // Update active index if needed
        if (updatedRecent.length === 0 || activeIndex >= updatedRecent.length) {
            setActiveIndex(Math.max(0, updatedRecent.length - 1));
        }
    }

    function clearRecentSearches() {
        setRecentSearches([]);
        setActiveIndex(0);
        localStorage.removeItem(RECENT_SEARCHES_KEY);
    }

    const displayedLocations = query.trim() ? locations : recentSearches;

    return (
        <>
            <Button
                variant="outline"
                aria-keyshortcuts="Control+K Meta+K"
                className="w-full min-w-0 justify-between md:w-auto md:min-w-[220px]"
                onClick={() => setOpen(true)}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <Search className="size-4 shrink-0" />
                    <span className="truncate">Search a city...</span>
                </span>

                <kbd className="hidden text-xs text-muted-foreground sm:inline">
                    {IS_MAC ? '⌘K' : 'Ctrl K'}
                </kbd>
            </Button>

            <Dialog
                open={open}
                onOpenChange={(value) => {
                    setOpen(value);

                    if (!value) {
                        setQuery('');
                        setLocations([]);
                    }
                }}
            >
                <DialogContent className="gap-3 p-3 sm:max-w-[560px]">
                    <DialogTitle className="sr-only">
                        Search locations
                    </DialogTitle>

                    <div className="flex items-center gap-2 border-b pb-3">
                        <Search className="size-5 text-muted-foreground" />

                        <Input
                            autoFocus
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setActiveIndex(0);
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="Search a city or location..."
                            className="border-0 shadow-none focus-visible:ring-0"
                        />
                    </div>

                    <div className="max-h-[320px] overflow-y-auto">
                        {loading && (
                            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                                <LoaderCircle className="size-4 animate-spin" />
                                Searching locations...
                            </div>
                        )}

                        {!loading && error && (
                            <p className="py-8 text-center text-sm text-destructive">
                                {error}
                            </p>
                        )}

                        {!loading &&
                            !error &&
                            query.trim().length >= 2 &&
                            locations.length === 0 && (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No locations found.
                                </p>
                            )}

                        {!loading &&
                            !error &&
                            query.trim().length < 2 &&
                            recentSearches.length === 0 && (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    Start typing to search for a city.
                                </p>
                            )}

                        {!loading &&
                            displayedLocations.map((location, index) => (
                                <div
                                    key={`${location.lat}-${location.lon}`}
                                    className={`group flex items-center gap-1 rounded-md pr-1 ${
                                        activeIndex === index
                                            ? 'bg-muted'
                                            : 'hover:bg-muted/50'
                                    }`}
                                    onMouseEnter={() => setActiveIndex(index)}
                                >
                                    <button
                                        type="button"
                                        aria-current={
                                            activeIndex === index
                                                ? 'true'
                                                : undefined
                                        }
                                        onClick={() =>
                                            selectLocation(location)
                                        }
                                        className="flex flex-1 items-center gap-3 rounded-md px-3 py-3 text-left"
                                    >
                                        {query.trim() ? (
                                            <MapPin className="size-4 text-muted-foreground" />
                                        ) : (
                                            <Clock className="size-4 text-muted-foreground" />
                                        )}

                                        <span className="flex flex-col">
                                            <span className="text-sm font-medium">
                                                {location.name}
                                            </span>

                                            <span className="text-xs text-muted-foreground">
                                                {[
                                                    location.state,
                                                    location.country,
                                                ]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </span>
                                        </span>
                                    </button>

                                    {!query.trim() && (
                                        <button
                                            type="button"
                                            aria-label={`Remove ${location.name} from recent searches`}
                                            onClick={(event) =>
                                                removeRecentSearch(
                                                    location,
                                                    event,
                                                )
                                            }
                                            className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-background hover:text-foreground"
                                        >
                                            <X className="size-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                    </div>

                    <div className="border-t pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>Navigate with ↑ ↓ and select with Enter</span>

                        {query.trim().length < 2 && recentSearches.length > 0 && (
                            <button
                                type="button"
                                onClick={clearRecentSearches}
                                className="underline underline-offset-4 hover:text-foreground"
                            >
                                Clear all
                            </button>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
