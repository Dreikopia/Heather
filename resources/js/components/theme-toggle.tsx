import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppearance } from '@/hooks/use-appearance';

export function ThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle light or dark mode"
                    onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                    className="group h-9 w-9 cursor-pointer"
                >
                    <span className="relative flex size-5 items-center justify-center">
                        <Sun
                            aria-hidden="true"
                            className="absolute size-5 scale-100 rotate-0 text-muted-foreground opacity-100 transition duration-200 group-hover:text-foreground motion-reduce:transition-none dark:scale-0 dark:-rotate-90 dark:opacity-0"
                        />
                        <Moon
                            aria-hidden="true"
                            className="absolute size-5 scale-0 rotate-90 text-muted-foreground opacity-0 transition duration-200 group-hover:text-foreground motion-reduce:transition-none dark:scale-100 dark:rotate-0 dark:opacity-100"
                        />
                    </span>
                </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle light or dark mode</TooltipContent>
        </Tooltip>
    );
}
