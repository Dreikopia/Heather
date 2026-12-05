import {
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudLightning,
    CloudMoon,
    CloudRain,
    CloudSnow,
    CloudSun,
    Cloudy,
    Moon,
    Sun,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

export interface ConditionVisual {
    Icon: LucideIcon;
    tone: string;
}

export function conditionVisual(
    icon: string,
    condition: string,
): ConditionVisual {
    const code = icon.slice(0, 2);
    const isNight = icon.endsWith('n');

    switch (code) {
        case '01':
            return {
                Icon: isNight ? Moon : Sun,
                tone: 'text-chart-5',
            };
        case '02':
            return {
                Icon: isNight ? CloudMoon : CloudSun,
                tone: 'text-chart-5',
            };
        case '03':
            return { Icon: Cloud, tone: 'text-chart-4' };
        case '04':
            return { Icon: Cloudy, tone: 'text-chart-4' };
        case '09':
            return { Icon: CloudDrizzle, tone: 'text-chart-2' };
        case '10':
            return { Icon: CloudRain, tone: 'text-chart-2' };
        case '11':
            return { Icon: CloudLightning, tone: 'text-chart-1' };
        case '13':
            return { Icon: CloudSnow, tone: 'text-chart-2' };
        case '50':
            return { Icon: CloudFog, tone: 'text-muted-foreground' };
    }

    const text = condition.toLowerCase();

    if (text.includes('thunder')) {
        return { Icon: CloudLightning, tone: 'text-chart-1' };
    }

    if (text.includes('rain') || text.includes('drizzle')) {
        return { Icon: CloudRain, tone: 'text-chart-2' };
    }

    if (text.includes('snow')) {
        return { Icon: CloudSnow, tone: 'text-chart-2' };
    }

    if (text.includes('clear')) {
        return { Icon: isNight ? Moon : Sun, tone: 'text-chart-5' };
    }

    if (text.includes('cloud')) {
        return { Icon: Cloud, tone: 'text-chart-4' };
    }

    if (
        text.includes('mist') ||
        text.includes('fog') ||
        text.includes('haze')
    ) {
        return { Icon: CloudFog, tone: 'text-muted-foreground' };
    }

    return { Icon: Cloud, tone: 'text-chart-4' };
}
