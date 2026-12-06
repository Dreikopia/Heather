import { ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWeatherUnit } from '@/hooks/use-weather-unit';

import type { WeatherUnit } from '@/types/weather';

const unitOptions: Array<{
    value: WeatherUnit;
    label: string;
    symbol: string;
}> = [
    { value: 'metric', label: 'Celsius', symbol: '°C' },
    { value: 'imperial', label: 'Fahrenheit', symbol: '°F' },
];

export function UnitToggle() {
    const { unit, setUnit } = useWeatherUnit();

    const currentUnit =
        unitOptions.find((option) => option.value === unit) ?? unitOptions[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    aria-label={`Temperature unit: ${currentUnit.label}`}
                    className="h-9 cursor-pointer gap-1 rounded-full px-3 font-mono text-sm font-medium tabular-nums"
                >
                    {currentUnit.symbol}

                    <ChevronDown
                        aria-hidden="true"
                        className="size-4 text-muted-foreground"
                    />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                    value={unit}
                    onValueChange={(value) => {
                        if (value === 'metric' || value === 'imperial') {
                            setUnit(value);
                        }
                    }}
                >
                    {unitOptions.map((option) => (
                        <DropdownMenuRadioItem
                            key={option.value}
                            value={option.value}
                            className="data-[state=checked]:text-primary"
                        >
                            {option.label}

                            <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                                {option.symbol}
                            </span>
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
