# Thirnex Task 4 — Weather Dashboard

A responsive, real-time weather dashboard built with HTML, CSS and vanilla JavaScript.

## Features
- Search weather by city name.
- Uses the Fetch API with `async/await`.
- Retrieves coordinates through the Open-Meteo Geocoding API.
- Retrieves live weather conditions and a five-day forecast through the Open-Meteo Forecast API.
- Displays temperature, feels-like temperature, humidity, wind speed, pressure, UV index and daily high/low.
- Handles invalid city names, HTTP errors and network failures.
- Dynamically creates forecast cards from JSON data.
- Responsive layout for desktop, tablet and mobile.
- No API key or installation required.

## Run the project
1. Extract the ZIP file.
2. Open the extracted `Thirnex_Task_4_Weather_Dashboard` folder in VS Code.
3. Open `index.html` in a browser. For the best development experience, use the VS Code Live Server extension and click **Go Live**.
4. Search for any city, for example Mumbai, Pune, London or Tokyo.

## APIs used
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Open-Meteo provides free weather data without requiring an API key. An internet connection is required.

## Project structure
```text
Thirnex_Task_4_Weather_Dashboard/
├── index.html
├── style.css
├── script.js
└── README.md
```
