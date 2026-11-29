import { useSyncExternalStore } from 'react';

import type { WeatherUnit } from '@/types/weather';

const STORAGE_KEY = 'heather:weather-unit';

const DEFAULT_UNIT: WeatherUnit = 'metric';

const listeners = new Set<() => void>();

let currentUnit: WeatherUnit = DEFAULT_UNIT;

const isWeatherUnit = (value: string | null): value is WeatherUnit => {
    return value === 'metric' || value === 'imperial';
};

const getStoredUnit = (): WeatherUnit => {
    if (typeof window === 'undefined') {
        return DEFAULT_UNIT;
    }

    const savedUnit = localStorage.getItem(STORAGE_KEY);

    return isWeatherUnit(savedUnit) ? savedUnit : DEFAULT_UNIT;
};

if (typeof window !== 'undefined') {
    currentUnit = getStoredUnit();
}

const subscribe = (callback: () => void): (() => void) => {
    listeners.add(callback);

    return () => {
        listeners.delete(callback);
    };
};

const notify = (): void => {
    listeners.forEach((listener) => listener());
};

const handleStorageChange = (event: StorageEvent): void => {
    if (event.key !== STORAGE_KEY) {
        return;
    }

    currentUnit = isWeatherUnit(event.newValue) ? event.newValue : DEFAULT_UNIT;

    notify();
};

export function initializeWeatherUnit(): void {
    if (typeof window === 'undefined') {
        return;
    }

    currentUnit = getStoredUnit();

    window.addEventListener('storage', handleStorageChange);
}

export function setWeatherUnit(unit: WeatherUnit): void {
    currentUnit = unit;

    if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, unit);
    }

    notify();
}

export type UseWeatherUnitReturn = {
    readonly unit: WeatherUnit;
    readonly setUnit: (unit: WeatherUnit) => void;
    readonly toggleUnit: () => void;
};

export function useWeatherUnit(): UseWeatherUnitReturn {
    const unit = useSyncExternalStore(
        subscribe,
        () => currentUnit,
        () => DEFAULT_UNIT,
    );

    return {
        unit,
        setUnit: setWeatherUnit,
        toggleUnit: () => {
            setWeatherUnit(currentUnit === 'metric' ? 'imperial' : 'metric');
        },
    };
}
