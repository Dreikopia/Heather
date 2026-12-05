import { Link } from '@inertiajs/react';

import AppLogo from '@/components/app-logo';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ThemeToggle } from '@/components/theme-toggle';
import { UnitToggle } from '@/components/unit-toggle';
import { LocationButton } from './location-button';
import { LocationSearch } from './location-search';

import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

export function AppHeader({ breadcrumbs = [] }: Props) {
    return (
        <>
            <div className="border-b border-sidebar-border/80">
                <div className="mx-auto flex flex-col gap-2 px-4 py-3 md:h-16 md:max-w-7xl md:flex-row md:items-center md:gap-0 md:py-0">
                    <Link
                        href={dashboard()}
                        prefetch
                        className="flex items-center space-x-2"
                    >
                        <AppLogo />
                    </Link>

                    <div className="flex w-full min-w-0 items-center gap-2 md:ml-auto md:w-auto">
                        <div className="flex min-w-0 flex-1 items-center gap-1 md:flex-none">
                            <LocationSearch />
                            <LocationButton />
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <UnitToggle />
                            <ThemeToggle />
                        </div>
                    </div>
                </div>
            </div>

            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b border-sidebar-border/70">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-neutral-500 md:max-w-7xl">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </>
    );
}
