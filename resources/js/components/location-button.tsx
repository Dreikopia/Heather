import { LoaderCircle, LocateFixed } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCurrentLocation } from '@/hooks/use-current-location';

export function LocationButton() {
    const { locate, loading, error } = useCurrentLocation();

    const label = error ?? 'Use my location';

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={label}
                    disabled={loading}
                    onClick={() => void locate()}
                    className="relative h-9 w-9 shrink-0 cursor-pointer"
                >
                    {loading ? (
                        <LoaderCircle
                            aria-hidden="true"
                            className="size-5 animate-spin text-muted-foreground"
                        />
                    ) : (
                        <LocateFixed
                            aria-hidden="true"
                            className="size-5 text-muted-foreground"
                        />
                    )}

                    {error && !loading && (
                        <span
                            aria-hidden="true"
                            className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive"
                        />
                    )}
                </Button>
            </TooltipTrigger>

            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}
