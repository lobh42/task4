const API_BASE = "https://api.open-meteo.com/v1/forecast";
const GEO_BASE = "https://geocoding-api.open-meteo.com/v1/search";

const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const statusBox = document.querySelector("#status");
const weatherContent = document.querySelector("#weather-content");

const weatherCodes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Depositing rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Moderate drizzle", "🌦️"], 55: ["Dense drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Freezing drizzle", "🌧️"],
  61: ["Slight rain", "🌦️"], 63: ["Moderate rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Slight snowfall", "🌨️"], 73: ["Moderate snowfall", "❄️"], 75: ["Heavy snowfall", "❄️"],
  77: ["Snow grains", "🌨️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Violent rain showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Thunderstorm with hail", "⛈️"]
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ["Weather conditions", "🌤️"];
}

function showStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.classList.toggle("error", isError);
  statusBox.hidden = false;
}

function formatDay(dateString, options = { weekday: "short" }) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-US", options);
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

async function getCoordinates(city) {
  const url = `${GEO_BASE}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("We couldn't search for that city. Please try again.");
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`No city named "${city}" was found. Check the spelling and try again.`);
  }
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    forecast_days: "5",
    timezone: "auto"
  });

  const response = await fetch(`${API_BASE}?${params}`);
  if (!response.ok) throw new Error("Weather data is temporarily unavailable. Please try again later.");
  return response.json();
}

function renderCurrent(weather) {
  const current = weather.current;
  const daily = weather.daily;
  const [description, icon] = getWeatherInfo(current.weather_code);

  setText("temperature", Math.round(current.temperature_2m));
  setText("condition", description);
  setText("feels-like", `${Math.round(current.apparent_temperature)}°C`);
  setText("humidity", current.relative_humidity_2m);
  setText("wind", Math.round(current.wind_speed_10m));
  setText("pressure", Math.round(current.pressure_msl));
  setText("uv", daily.uv_index_max[0] ?? "—");
  setText("uv-note", getUvDescription(daily.uv_index_max[0]));
  setText("high-low", `H: ${Math.round(daily.temperature_2m_max[0])}°  ·  L: ${Math.round(daily.temperature_2m_min[0])}°`);
  setText("daylight", current.is_day ? "Daytime" : "Nighttime");
  document.querySelector("#weather-icon").textContent = icon;

  const date = new Date(current.time);
  setText("current-date", date.toLocaleString("en-US", {
    weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit"
  }));
}

function getUvDescription(value) {
  if (value == null) return "UV intensity";
  if (value <= 2) return "Low intensity";
  if (value <= 5) return "Moderate intensity";
  if (value <= 7) return "High intensity";
  if (value <= 10) return "Very high intensity";
  return "Extreme intensity";
}

function renderForecast(daily) {
  const forecastList = document.querySelector("#forecast-list");
  forecastList.replaceChildren();

  daily.time.forEach((date, index) => {
    const [description, icon] = getWeatherInfo(daily.weather_code[index]);
    const day = document.createElement("article");
    day.className = "forecast-day";

    const name = document.createElement("div");
    name.className = "forecast-name";
    name.textContent = index === 0 ? "Today" : formatDay(date);

    const weatherIcon = document.createElement("div");
    weatherIcon.className = "forecast-icon";
    weatherIcon.textContent = icon;
    weatherIcon.setAttribute("aria-label", description);

    const temps = document.createElement("div");
    temps.className = "forecast-temps";
    temps.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;
    temps.append(low);

    const desc = document.createElement("div");
    desc.className = "forecast-desc";
    desc.textContent = description;

    day.append(name, weatherIcon, temps, desc);
    forecastList.append(day);
  });
}

async function searchWeather(city) {
  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  weatherContent.hidden = true;
  showStatus(`Finding weather for ${city}...`);

  try {
    const place = await getCoordinates(city);
    const weather = await getWeather(place.latitude, place.longitude);

    setText("location-name", [place.name, place.admin1, place.country].filter(Boolean).join(", "));
    renderCurrent(weather);
    renderForecast(weather.daily);

    statusBox.hidden = true;
    weatherContent.hidden = false;
  } catch (error) {
    showStatus(error.message || "Something went wrong. Please check your connection and try again.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">↗</span>';
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    showStatus("Please enter a city name to search.", true);
    cityInput.focus();
    return;
  }
  searchWeather(city);
});

// Load a useful default city on the first visit.
searchWeather("Mumbai");
