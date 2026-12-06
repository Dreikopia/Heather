import { Head, Link } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 text-foreground">
            <Head title="Page not found" />
            <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
                <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border border-border bg-card">
                    <AppLogoIcon className="size-8 text-primary" />
                </div>
                <p className="font-mono text-sm font-semibold tracking-wider text-muted-foreground uppercase tabular-nums">
                    404 error
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                    Page not found
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    The page you are looking for doesn't exist or has been
                    moved.
                </p>
                <div className="mt-6">
                    <Button asChild>
                        <Link href="/">Back to dashboard</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
