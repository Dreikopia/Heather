# Heather --- Product Requirements Document (PRD)

**Document:** PRD\
**Product:** Heather\
**Version:** 1.2\
**Status:** Draft\
**Date:** 28 November 2026

------------------------------------------------------------------------

## 1. Product Overview

Heather is a responsive weather dashboard that lets users search for
locations, view current weather conditions, explore hourly forecasts
through interactive charts, and see weather information on an
interactive map.

The frontend is built with React and TypeScript. Laravel provides the
backend REST API, communicates with the weather provider, and caches
weather responses using Redis. Mapbox is used by the frontend for the
interactive map.

The product follows the feature set demonstrated in the reference
weather-app tutorial.

## 2. Product Goals

1.  Recreate the weather dashboard experience and core features
    demonstrated in the reference tutorial.
2.  Keep third-party weather credentials on the Laravel backend.
3.  Reduce repeated weather-provider requests through Redis caching.
4.  Provide a responsive and accessible interface for desktop and mobile
    browsers.
5.  Keep the implementation suitable for learning React, TypeScript,
    Laravel, API design, and caching.

## 3. Target Users

People who want to check current weather and explore hourly weather
conditions for locations they choose. The dashboard is publicly
accessible --- no accounts or sign-in required.

## 4. Scope

### 4.1 Included in the Initial Release

-   Light and dark themes.
-   Fast location search with keyboard shortcuts.
-   Celsius and Fahrenheit display units.
-   Browser geolocation.
-   Current weather information.
-   Interactive Mapbox weather-location map.
-   Hourly weather information and charts.
-   Laravel REST API integration with the weather provider.
-   Redis caching and API rate limiting.
-   Responsive layout and user-facing loading, empty, and error states.

### 4.2 Out of Scope

The following are not part of the initial release:

-   User accounts, registration, login, logout, or password reset.
-   Email verification.
-   Social login (Google, Facebook, GitHub, etc.).
-   Multi-factor authentication.
-   User roles, admin dashboards, or role-based permissions.
-   Paid subscriptions or billing.
-   Saved/favorite locations.
-   Weather alerts, push notifications, or email alerts.
-   Location sharing, live location tracking, or location history.
-   Historical weather archives.
-   Collaboration or shared dashboards.
-   Native iOS or Android applications.
-   A separate database-backed weather history system.

## 5. Functional Requirements --- Weather Dashboard

### 5.1 Application Header

The header contains:

-   Heather branding.
-   Location search.
-   Unit selector.
-   Light/dark theme toggle.

The header should remain usable on smaller screens.

### 5.2 Fast Location Search

Users can search for a city or location.

Requirements:

-   Provide a command-style search interface.
-   Support `Ctrl + K` on Windows/Linux and `Cmd + K` on macOS to open
    search.
-   Allow keyboard navigation through search results.
-   Display loading, no-results, and error states.
-   Selecting a result updates the dashboard to the chosen location.
-   Limit the number of displayed results.
-   Debounce search input to avoid unnecessary requests.

### 5.3 Unit Selection

Users can switch between:

-   Metric: temperature in Celsius and wind speed in meters per second.
-   Imperial: temperature in Fahrenheit and wind speed in miles per
    hour.

Requirements:

-   Update displayed values consistently across the dashboard and
    charts.
-   Persist the selected unit in browser storage.
-   Send the appropriate unit preference to the Laravel API when
    required.

### 5.4 Theme

Users can switch between light and dark themes.

Requirements:

-   Provide a visible theme toggle.
-   Apply the selected theme consistently to cards, menus, charts, map
    overlays, and other interface elements.
-   Persist the theme preference in browser storage.
-   Use the system theme as the initial preference when no saved
    preference exists, if supported by the UI implementation.

### 5.5 Current Location

Users can request weather for their current location through the browser
Geolocation API.

Requirements:

-   Ask for location permission only after the user chooses the
    current-location action or when the product's initial-location
    behavior requires it.
-   Use latitude and longitude returned by the browser to request
    weather.
-   Handle denied permission, unavailable location, timeout, and
    unsupported browser states.
-   Do not continuously track the user's location.
-   Do not store precise location history.

### 5.6 Page Header

Show the selected location and relevant date information above the
weather content.

### 5.7 Current Weather Card

Display the current weather information returned by the weather
provider, including available fields such as:

-   Location name.
-   Current temperature.
-   Weather condition and description.
-   Weather icon.
-   Feels-like temperature.
-   Humidity.
-   Wind speed and direction.
-   Pressure.
-   Visibility.
-   UV index.
-   Cloud cover.

The UI should handle missing provider fields gracefully.

### 5.8 Interactive Map

Use Mapbox to display an interactive map centered on the selected
location.

Requirements:

-   Update the map when the selected location changes.
-   Provide appropriate map controls and a location marker.
-   Keep the Mapbox public token in frontend configuration and restrict
    it to the application's allowed origins.
-   Do not expose the OpenWeather API key in the frontend.
-   Provide a fallback state if the map cannot load.

The map is a location visualization; continuous tracking and route
navigation are not required.

### 5.9 Hourly Weather and Charts

Provide an hourly weather section with the following tabs:

1.  Overview --- temperature.
2.  Precipitation.
3.  Wind.
4.  Humidity.
5.  Cloud cover.
6.  Pressure.
7.  UV index.
8.  Visibility.
9.  Feels like.

Requirements:

-   Display hourly forecast data returned by the backend.
-   Use bar and/or area charts appropriate to each data series.
-   Show readable labels, units, and tooltips.
-   Update chart values when the selected location or unit changes.
-   Handle missing or incomplete forecast data.
-   Make charts usable on mobile screens.

### 5.10 Footer

Provide a simple footer with relevant application and data-provider
attribution where required by provider terms.

## 6. Backend Requirements

### 6.1 Laravel API

Laravel is responsible for:

-   Validating API inputs.
-   Communicating with the weather provider.
-   Normalizing provider responses for the frontend.
-   Caching responses.
-   Applying API rate limits.
-   Handling provider failures and returning consistent error responses.

Use Laravel's HTTP Client for outbound weather-provider requests.

### 6.2 Initial API Endpoints

All weather endpoints are public (no authentication required).

  --------------------------------------------------------------------------------
  Method                  Endpoint                         Purpose
  ----------------------- -------------------------------- -----------------------
  `GET`                   `/api/weather/current`           Retrieve current
                                                           weather for latitude,
                                                           longitude, and units.

  `GET`                   `/api/weather/hourly`            Retrieve hourly
                                                           forecast data for
                                                           latitude, longitude,
                                                           and units.

  `GET`                   `/api/weather/search`            Search for locations.

  `GET`                   `/api/weather/reverse-geocode`   Resolve coordinates to
                                                           a readable location
                                                           name when supported by
                                                           the provider.
  --------------------------------------------------------------------------------

Example weather request:

`GET /api/weather/current?lat=14.5995&lon=120.9842&units=metric`

Example hourly request:

`GET /api/weather/hourly?lat=14.5995&lon=120.9842&units=metric`

### 6.3 Validation

-   Validate latitude and longitude ranges.
-   Restrict `units` to supported values such as `metric` and
    `imperial`.
-   Validate search query length and reject empty or excessively long
    queries.
-   Return clear `422` validation responses for invalid input.
-   Never trust frontend validation alone.

### 6.4 Service Layer

Keep weather-provider communication in a focused Laravel service, such
as `WeatherService`.

Responsibilities:

-   Build provider requests.
-   Apply timeouts.
-   Handle provider response errors.
-   Normalize data into the shape expected by the frontend.
-   Avoid placing provider-specific request logic in controllers.

Controllers should remain small and delegate provider work to the
service.

### 6.5 Environment Configuration and Secrets

-   Store the weather-provider API key in Laravel environment
    configuration.
-   Never commit real API keys or secrets to source control.
-   Do not send the weather-provider API key to the browser.
-   Store Redis connection settings in environment configuration.
-   Keep the Mapbox public token separate from server-only secrets and
    restrict its allowed origins.

## 7. Redis Caching

Use Redis to reduce repeated requests to the weather provider.

Suggested initial cache durations:

  Data                  Suggested TTL
  ------------------- ---------------
  Current weather           5 minutes
  Hourly forecast          10 minutes
  Location search            24 hours
  Reverse geocoding          24 hours

Requirements:

-   Build cache keys from the requested coordinates, units, and relevant
    query values.
-   Ensure metric and imperial requests do not incorrectly share
    incompatible cached responses.
-   Cache successful provider responses.
-   Avoid caching transient provider errors as successful data.
-   Allow expired entries to be refreshed on the next request.
-   Keep TTL values configurable so they can be adjusted after testing.

These durations are initial defaults, not guarantees about provider
freshness or rate limits.

## 8. Rate Limiting and Reliability

-   Apply Laravel rate limiting to weather endpoints.
-   Choose weather API limits that protect the application without
    making normal dashboard use frustrating.
-   Handle provider timeouts, unavailable services, invalid provider
    responses, and quota errors.
-   Return consistent JSON error structures and appropriate HTTP status
    codes.
-   Do not expose provider credentials or internal exception details to
    clients.
-   Show retry guidance when a temporary weather-provider failure
    occurs.

Laravel's application rate limits and the weather provider's own quota
limits are separate concerns; both must be respected.

## 9. Frontend Requirements

Use React with TypeScript.

The frontend is responsible for:

-   Rendering the dashboard.
-   Managing theme and unit preferences.
-   Managing location search and selected location.
-   Requesting browser geolocation.
-   Calling Laravel endpoints.
-   Displaying current weather and hourly charts.
-   Rendering the Mapbox map.

Recommended React concepts and APIs to practice:

-   `useState`
-   `useEffect`
-   `useContext`
-   `useRef`
-   `useMemo`
-   `useCallback`
-   Custom hooks
-   TypeScript interfaces and types

Use a consistent API client (Axios or an equivalent HTTP client) for
calls to the Laravel API.

## 10. Data Storage

No application database tables are required for the initial release.
Theme and unit preferences may be stored in browser storage.

Redis is used for temporary weather-response caching.

## 11. Non-Functional Requirements

### Security

-   Use HTTPS in production.
-   Protect state-changing requests with CSRF protection.
-   Configure CORS to allow only the intended frontend origin(s).
-   Validate all user input server-side.
-   Keep server-side API credentials secret.
-   Avoid logging API credentials or precise location data.

### Performance

-   Use Redis caching for weather-provider responses.
-   Debounce location search.
-   Avoid unnecessary React re-renders and duplicate API requests.
-   Load charts and map resources without blocking the initial
    application shell where practical.

### Usability and Accessibility

-   Provide responsive layouts for desktop, tablet, and mobile.
-   Provide keyboard-accessible search and controls.
-   Use clear labels and readable chart units.
-   Provide visible loading, empty, success, and error states.
-   Ensure light and dark themes maintain readable contrast.

### Maintainability

-   Keep weather-provider integration, caching, and controllers separated
    by responsibility.
-   Use TypeScript types for API responses.
-   Keep provider-specific response mapping on the backend.
-   Avoid unnecessary abstractions and dependencies.

## 12. Suggested Project Structure

The exact structure may follow the selected Laravel starter/scaffolding
conventions, but responsibilities should remain clear.

### Laravel

``` text
app/
├── Http/
│   ├── Controllers/
│   │   └── Api/
│   │       └── WeatherController.php
│   ├── Requests/
│   │   └── Weather/
│   └── Resources/
├── Services/
│   └── WeatherService.php
└── ...

config/
routes/
├── api.php
└── web.php
```

### React

``` text
src/
├── components/
│   ├── layout/
│   ├── weather/
│   ├── charts/
│   └── ui/
├── features/
│   ├── search/
│   ├── current-weather/
│   └── hourly-weather/
├── hooks/
├── lib/
│   └── api.ts
├── context/
├── types/
└── pages/
```

This is a suggested organization, not a requirement to create every
folder before it is needed.

## 13. Implementation Roadmap

### Phase 1 --- Project Foundation

-   Create the Laravel and React/TypeScript application structure.
-   Configure local development and environment variables.
-   Confirm frontend/backend origins and API communication.
-   Configure the database and Redis.

### Phase 2 --- Application Shell and Preferences

-   Build the dashboard layout.
-   Add the header and footer.
-   Implement light/dark theme.
-   Implement metric/imperial unit selection.
-   Persist theme and unit preferences.

### Phase 3 --- Location Search and Geolocation

-   Implement command-style search.
-   Add keyboard shortcuts and keyboard navigation.
-   Build the Laravel location-search endpoint.
-   Implement browser geolocation and its permission/error states.
-   Update the selected location.

### Phase 4 --- Weather Backend

-   Configure the weather provider and server-side API key.
-   Build the weather service.
-   Implement current weather and hourly forecast endpoints.
-   Add validation and normalized API responses.
-   Add consistent error handling.

### Phase 5 --- Current Weather UI

-   Build the page header.
-   Build the current weather card.
-   Connect the card to the Laravel API.
-   Add loading and error states.

### Phase 6 --- Mapbox

-   Configure the restricted public Mapbox token.
-   Render the map and selected-location marker.
-   Update the map when the selected location changes.
-   Add map loading and failure states.

### Phase 7 --- Hourly Weather and Charts

-   Build the hourly weather section.
-   Implement all nine chart tabs.
-   Connect charts to hourly API data.
-   Verify unit conversion and responsive behavior.

### Phase 8 --- Caching and Rate Limits

-   Add Redis cache keys and TTLs.
-   Test cache hits, misses, and expiration.
-   Apply endpoint rate limiting.
-   Test provider timeout and quota-error handling.

### Phase 9 --- Testing and Polish

-   Test weather endpoints and validation.
-   Test cache behavior and rate limiting.
-   Test geolocation, search, unit switching, themes, maps, and charts.
-   Test responsive layouts and accessibility basics.

## 14. Acceptance Criteria

The initial release is considered complete when:

### Weather Dashboard

-   A user can search for a location.
-   `Ctrl + K` / `Cmd + K` opens the search interface.
-   A user can request weather for their current browser location.
-   The current weather card displays the available current conditions.
-   The Mapbox map reflects the selected location.
-   All nine hourly weather tabs display their corresponding data when
    available.
-   Metric and imperial units are applied consistently.
-   Light and dark themes work and persist.
-   Loading, empty, permission-denied, and error states are handled.

### Backend and Operations

-   Weather-provider credentials are stored only on the backend.
-   The Laravel API validates incoming parameters.
-   Redis caches successful weather and location responses using the
    configured TTLs.
-   Laravel rate limits protect weather endpoints.
-   Provider failures return safe, consistent errors.
-   The application works on desktop and mobile browsers.

## 15. Reference Implementation

The product's weather-dashboard feature set is based on the tutorial:

**Build an Advance Weather APP With ReactJS --- Codewithsadee**

The tutorial demonstrates React, TypeScript, shadcn/ui, Mapbox, and
OpenWeather integration. Heather retains the demonstrated
weather-dashboard features while adding Laravel as the backend and
Redis caching.

### Tutorial feature checklist

-   Fast search command with keyboard shortcuts.
-   Light/dark theme.
-   Celsius/Fahrenheit unit conversion.
-   Current-location weather.
-   Interactive Mapbox map.
-   Bar and area charts for hourly weather data.
-   Overview, precipitation, wind, humidity, cloud cover, pressure, UV
    index, visibility, and feels-like chart views.

------------------------------------------------------------------------

## 16. Key Technical Decisions to Confirm During Setup

The following are implementation choices to confirm when the project is
initialized:

1.  The exact Laravel version.
2.  Whether the React frontend is served from the same top-level domain
    or a separate subdomain/origin. This affects CORS and CSRF
    configuration.
3.  The selected weather-provider plan and the exact endpoints/fields
    available under that plan.
4.  The Mapbox token restrictions and required attribution.

These decisions should be resolved during setup without expanding the
initial product scope.