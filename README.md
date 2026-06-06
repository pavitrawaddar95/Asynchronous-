# Live Weather Dashboard

A simple real-time weather dashboard built with HTML, CSS, and JavaScript.

## Features

- Fetches live weather data from Open-Meteo REST APIs
- Uses `fetch` with `async/await`
- Handles network and API errors gracefully
- Parses nested JSON data from geocoding and weather endpoints
- Supports search by city name

## Run locally

1. Open `index.html` in any modern browser.
2. Enter a city name and submit the form.

No build tools or API keys are required.

## Notes

- The project uses Open-Meteo for geocoding and forecast data.
- Humidity is extracted by matching the forecast hour with the current weather time.
