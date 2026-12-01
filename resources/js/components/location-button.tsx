import { LoaderCircle, LocateFixed } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCurrentLocation } from '@/hooks/use-current-location';

export function LocationButton() {
    const { locate, loading } = useCurrentLocation();

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Use my location"
                    disabled={loading}
                    onClick={() => void locate()}
                    className="h-9 w-9 cursor-pointer"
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
                </Button>
            </TooltipTrigger>

            <TooltipContent>Use my location</TooltipContent>
        </Tooltip>
    );
}
