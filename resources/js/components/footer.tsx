export function Footer() {
    return (
        <footer className="bg-surface border-t border-border px-6 py-8 text-xs text-muted-foreground">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="leading-none">
                    Weather data by{' '}
                    <a
                        href="https://openweathermap.org"
                        className="text-primary hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        OpenWeather
                    </a>
                    .
                </p>

                <p className="leading-none">
                    Map by{' '}
                    <a
                        href="https://www.mapbox.com"
                        className="text-primary hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Mapbox
                    </a>
                    .
                </p>
            </div>
        </footer>
    );
}
