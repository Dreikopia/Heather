# Heather

[![PHP Version](https://img.shields.io/badge/PHP-%5E8.3-777BB4?style=flat&logo=php&logoColor=white)](https://php.net)
[![Laravel Version](https://img.shields.io/badge/Laravel-13.x-FF2D20?style=flat&logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Inertia.js](https://img.shields.io/badge/Inertia.js-v3-CC6699?style=flat&logo=inertia&logoColor=white)](https://inertiajs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Live Demo: https://heather-e95s.onrender.com/

A calm, meteorological instrument panel designed for speed and clarity. Heather combines a precision React/TypeScript frontend with a robust Laravel backend and Redis caching to deliver real-time weather conditions, interactive hourly charts, and location intelligence without clutter or visual noise.

---

## Application Preview

![Application Preview](https://github.com/Dreikopia/Heather/blob/877200819f35e57615edc26e48d8633960a7ab79/Screenshot%202026-12-06%20081539.png?raw=true)

![Application Preview](https://github.com/Dreikopia/Heather/blob/877200819f35e57615edc26e48d8633960a7ab79/Screenshot%202026-12-05%20211531.png?raw=true)

![Application Preview](https://github.com/Dreikopia/Heather/blob/877200819f35e57615edc26e48d8633960a7ab79/Screenshot%202026-12-06%20202402.png?raw=true)
---

## 1. Overview

Heather is a responsive, public-access weather dashboard designed as a meteorological instrument rather than a weather poster. It provides instant access to current atmospheric conditions, 24-hour forecasts, and detailed meteorological metrics (precipitation, wind, humidity, pressure, cloud cover, UV index, visibility, and feels-like temperature).

The application solves the problem of sluggish, ad-heavy, and visually distracting weather sites by adopting a quiet, neutral chrome aesthetic (mist-grey ground, white panels, hairline borders) where color is strictly reserved for weather data and active selections. Performance is optimized via server-side Redis caching to prevent rate-limiting and redundant third-party API calls.

---

## 2. Key Features

- **Fast Location Search:** Command-palette interface supporting keyboard navigation and global shortcuts (`Ctrl + K` on Windows/Linux, `Cmd + K` on macOS).
- **Current Location Geolocation:** Instantly fetch local weather via the browser Geolocation API.
- **Unit Toggle:** Seamlessly switch between Metric (`°C`, `m/s`) and Imperial (`°F`, `mph`) with consistent state propagation.
- **Dark & Light Themes:** Calibrated themes maintaining optimal contrast and visual hierarchy across all surfaces and chart plots.
- **Interactive Weather Map:** Mapbox GL integration centered on the selected location with themed styling and custom markers.
- **Hourly Forecast & Charts:** 24-hour horizontal forecast ribbon and interactive Recharts visualizations across nine distinct metric tabs (Overview, Precipitation, Wind, Humidity, Cloud Cover, Pressure, UV Index, Visibility, Feels Like).
- **Secure Backend Integration:** Third-party OpenWeather API credentials are securely isolated on the Laravel server, protected by rate limiting and response caching.

---

## 3. Technology Stack

| Category               | Technology                  | Purpose                                                                  |
| :--------------------- | :-------------------------- | :----------------------------------------------------------------------- |
| **Backend Framework**  | Laravel 13 (PHP 8.3+)       | REST API endpoints, input validation, service architecture, and routing. |
| **Frontend Framework** | React 19 & Inertia.js v3    | Client-side reactive SPA architecture without complex client routing.    |
| **Type Safety**        | TypeScript                  | Strict type definitions for API responses, props, and UI components.     |
| **Styling & UI**       | Tailwind CSS v4 & shadcn/ui | Utility-first styling bound to semantic design tokens (`DESIGN.md`).     |
| **Data Visualization** | Recharts                    | Responsive thermal, water, air, sky, and UV chart plots.                 |
| **Mapping**            | Mapbox GL                   | Interactive location inset and map rendering.                            |
| **Caching & Storage**  | Redis (Predis)              | High-performance server-side caching for weather provider responses.     |
| **Database**           | PostgreSQL / Neon           | Managed relational database support.                                     |
| **Development Tools**  | Vite+ & Laravel Wayfinder   | Asset bundling, hot module replacement, and typed route generation.      |
| **Deployment**         | Render, Neon, Upstash       | Production deployment stack with managed PostgreSQL (Neon) and Redis (Upstash) |

---

## 4. System Architecture

Heather follows a clean, service-oriented monolithic architecture powered by Laravel and Inertia.js:

```
┌─────────────────┐       Inertia / XHR       ┌──────────────────┐
│  React 19 SPA   │ ────────────────────────> │ Laravel 13 API   │
│  (Client side)  │                           │ (Server side)    │
└─────────────────┘                           └────────┬─────────┘
                                                        │
                                                        ▼
                                               ┌──────────────────┐
                                               │ WeatherService & │
                                               │ SearchService    │
                                               └────────┬─────────┘
                                                        │
                               ┌────────────────────────┴────────────────────────┐
                               ▼                                                 ▼
                     ┌──────────────────┐                              ┌──────────────────┐
                     │ Redis Cache (TTL)│                              │ OpenWeather API  │
                     └──────────────────┘                              └──────────────────┘
```

- **Client-Server Communication:** The frontend renders via Inertia.js v3 and communicates with dedicated JSON REST endpoints (`/api/weather/*`) protected by rate limiting.
- **Service Layer:** Controllers (`WeatherController`, `LocationSearchController`, `ReverseGeocodeController`) delegate external API requests and response normalization to dedicated services (`WeatherService`, `LocationSearchService`).
- **Caching Strategy:** Responses from OpenWeather are cached in Redis with configurable Time-To-Live (TTL) values to ensure rapid response times and respect provider rate limits.

---

## 5. Project Structure

```text
heather/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/   # Weather, search, and reverse-geocode API controllers
│   │   ├── Requests/          # Form request validation classes
│   │   └── Middleware/        # Inertia and appearance middleware
│   └── Services/              # Business logic (WeatherService, LocationSearchService)
├── bootstrap/                 # Application bootstrap and cache configuration
├── config/                    # Application configuration files
├── database/                  # Migrations, factories, and seeders
├── resources/
│   ├── css/
│   │   └── app.css            # Tailwind v4 directives and design tokens
│   ├── js/
│   │   ├── components/        # UI primitives, charts, and weather widgets
│   │   ├── hooks/             # Custom React hooks (geolocation, units, search)
│   │   ├── layouts/           # App layout and header wrappers
│   │   ├── lib/               # Utility functions and API clients
│   │   ├── pages/             # Inertia page components (dashboard.tsx)
│   │   └── types/             # TypeScript interface definitions
│   └── views/
│       └── app.blade.php      # Main application Blade template
├── routes/
│   ├── api.php                # Weather API route definitions
│   └── web.php                # Inertia root route
└── tests/                     # Pest feature and unit test suites
```

---

## 6. Prerequisites

Ensure your development environment includes:

- **PHP** >= 8.3 with extensions (`Ctype`, `DOM`, `Fileinfo`, `Filter`, `Hash`, `Mbstring`, `OpenSSL`, `PCRE`, `PDO`, `Session`, `Tokenizer`, `XML`)
- **Composer** >= 2.x
- **Node.js** >= 20.x and **npm**
- **Redis** server running locally or accessible via connection string
- **PostgreSQL** or SQLite (for local development)

---

## 7. Local Development Setup

Follow these steps to set up Heather locally:

1. **Clone the repository:**

    ```bash
    git clone https://github.com/your-username/heather.git
    cd heather
    ```

2. **Install PHP dependencies:**

    ```bash
    composer install
    ```

3. **Install JavaScript dependencies:**

    ```bash
    npm install
    ```

4. **Configure environment variables:**
   Copy the example environment file and configure your keys:

    ```bash
    cp .env.example .env
    ```

    _Note: Set your `OPENWEATHER_API_KEY` and `VITE_MAPBOX_TOKEN` in `.env`._

5. **Generate application key:**

    ```bash
    php artisan key:generate
    ```

6. **Run database migrations:**

    ```bash
    php artisan migrate
    ```

7. **Start development servers:**
   Run Laravel and Vite concurrently:

    ```bash
    composer run dev
    ```

    Alternatively, start them in separate terminals:

    ```bash
    php artisan serve
    ```

    ```bash
    npm run dev
    ```

8. **Access the application:**
   Open your browser at `http://127.0.0.1:8000`.

---

## 8. Environment Configuration

Key environment variables required in `.env`:

```env
APP_NAME=Heather
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
# DB_DATABASE=database/database.sqlite

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

OPENWEATHER_API_KEY=your_openweather_api_key_here
VITE_MAPBOX_TOKEN=your_mapbox_public_token_here
```

---

## 9. Deployment

Heather is production-ready and can be deployed on modern cloud infrastructure such as **Render**, **Laravel Cloud**, or custom VPS environments backed by **Neon PostgreSQL** and **Upstash Redis**.

The deployment stack consists of:

- **Render:** Frontend hosting and API deployment
- **Neon:** Managed PostgreSQL database  
- **Upstash:** Serverless Redis caching

### Production Checklist

1. **Environment Variables:** Set `APP_ENV=production`, `APP_DEBUG=false`, and configure production database (`DB_CONNECTION=pgsql`), Redis connection (`REDIS_URL`), `OPENWEATHER_API_KEY`, and `VITE_MAPBOX_TOKEN`.
2. **Database Migrations:** Run `php artisan migrate --force`.
3. **Asset Compilation:** Run `npm run build` to compile production Vite assets.
4. **Optimization:** Cache configuration and routes:
    ```bash
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    ```

---

## 10. Testing

Heather uses **Pest** for robust PHP testing. Run the test suite with:

```bash
php artisan test
```

Or directly via Pest:

```bash
vendor/bin/pest
```

---

## 11. What I Learned

Developing Heather provided valuable engineering insights across full-stack Laravel and React development:

- **Service-Oriented Backend Decoupling:** Encapsulating third-party OpenWeather API communication inside dedicated service classes (`WeatherService`) kept controllers exceptionally lean, testable, and maintainable.
- **Multi-Dimensional Redis Caching:** Designing cache keys that incorporate latitude, longitude, and unit preferences (`weather:current:{$lat}:{$lon}:{$units}`) prevented mismatched metric/imperial data leakage while drastically reducing external API load.
- **Semantic Design Tokens in Tailwind v4:** Implementing `DESIGN.md` specifications directly into CSS variables and Tailwind v4 theme bindings reinforced how strict chromatic restraint (restricting saturated colors strictly to weather data) elevates UI clarity.
- **Inertia v3 SPA Ergonomics:** Leveraging Inertia.js v3 allowed building a highly reactive, client-side dashboard experience in React 19 without the boilerplate and routing complexity of a standalone API + SPA frontend split.
- **AI-Assisted Development:** Heather was built using AI tools such as opencode and skills like frontend design (ponytail) and Laravel boost, used strictly as productivity tools to enhance—not replace—human engineering judgment and code quality.

---

## AI-Assisted Development

Used [OpenCode](https://opencode.ai/) as an AI-assisted coding tool throughout development, leveraging specialized skills to improve implementation quality and development efficiency.

- **Frontend Design:** Used frontend design skills to guide UI implementation, visual hierarchy, layout, and consistency.
- **Ponytail:** Applied code simplification principles to reduce unnecessary abstractions, dependencies, and complexity while maintaining functionality.
- **Developer Oversight:** Reviewed and validated AI-generated code, maintaining control over architectural decisions and implementation.
  
---

## 12. Future Improvements

- **UV Index Provider Integration:** Upgrading the weather provider tier to supply live UV index data for hourly forecasts (replacing the current free-tier fallback).
- **Saved & Favorite Locations:** Adding local storage persistence for quick-access favorite cities.
- **Severe Weather Alerts:** Integrating real-time weather warning notifications from meteorological services.

---

## 13. License

This project is open-sourced software licensed under the [MIT license](LICENSE).
