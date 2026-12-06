import { usePage } from '@inertiajs/react';

export default function AppLogo() {
    const { name } = usePage<{ name: string }>().props;

    return (
        <img
            src="/heather-logo.png"
            alt={`${name} logo`}
            className="h-7 w-auto object-contain select-none"
        />
    );
}
