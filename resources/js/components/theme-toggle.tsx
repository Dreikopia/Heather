import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={label}
                    onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                    className="group h-9 w-9 cursor-pointer"
                >
                    <span className="relative flex size-5 items-center justify-center">
                        <Sun
                            aria-hidden="true"
                            className={cn(
                                'absolute size-5 text-muted-foreground transition duration-200 group-hover:text-foreground motion-reduce:transition-none',
                                isDark
                                    ? 'scale-0 -rotate-90 opacity-0'
                                    : 'scale-100 rotate-0 opacity-100',
                            )}
                        />
                        <Moon
                            aria-hidden="true"
                            className={cn(
                                'absolute size-5 text-muted-foreground transition duration-200 group-hover:text-foreground motion-reduce:transition-none',
                                isDark
                                    ? 'scale-100 rotate-0 opacity-100'
                                    : 'scale-0 rotate-90 opacity-0',
                            )}
                        />
                    </span>
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}
