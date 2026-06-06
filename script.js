const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const statusMessage = document.getElementById('status-message');
const dashboard = document.getElementById('dashboard');
const locationName = document.getElementById('location-name');
const locationRegion = document.getElementById('location-region');
const temperatureOutput = document.getElementById('temperature');
const humidityOutput = document.getElementById('humidity');
const windSpeedOutput = document.getElementById('wind-speed');
const localTimeOutput = document.getElementById('local-time');

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

form.addEventListener('submit', async event => {
  event.preventDefault();
  const cityName = cityInput.value.trim();
  if (!cityName) {
    showStatus('Please type a city name.', 'error');
    return;
  }

  clearDashboard();
  showStatus('Looking up weather for ' + cityName + '...', '');

  try {
    const location = await fetchLocation(cityName);
    const weather = await fetchWeather(location.latitude, location.longitude, location.timezone);
    renderWeather(location, weather);
    showStatus('Weather loaded successfully.');
  } catch (error) {
    showStatus(error.message, 'error');
    console.error(error);
  }
});

async function fetchLocation(city) {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding API error: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  const match = json.results && json.results[0];
  if (!match) {
    throw new Error('City not found. Try another name.');
  }

  return {
    name: match.name,
    region: [match.admin1, match.admin2, match.country].filter(Boolean).join(', '),
    latitude: match.latitude,
    longitude: match.longitude,
    timezone: match.timezone || 'UTC'
  };
}

async function fetchWeather(latitude, longitude, timezone) {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    hourly: 'temperature_2m,relativehumidity_2m,windspeed_10m',
    current_weather: 'true',
    timezone: timezone
  });

  const response = await fetch(`${WEATHER_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const { current_weather, hourly } = data;
  if (!current_weather || !hourly) {
    throw new Error('Weather response is missing required data.');
  }

  const currentTime = current_weather.time;
  const timeIndex = hourly.time.indexOf(currentTime);
  const humidity = timeIndex >= 0 ? hourly.relativehumidity_2m[timeIndex] : null;
  const windspeed = current_weather.windspeed;
  const temperature = current_weather.temperature;

  return {
    temperature,
    humidity,
    windspeed,
    time: currentTime,
    units: {
      temperature: data.hourly_units?.temperature_2m || '°C',
      humidity: data.hourly_units?.relativehumidity_2m || '%',
      windspeed: data.hourly_units?.windspeed_10m || 'km/h'
    }
  };
}

function renderWeather(location, weather) {
  locationName.textContent = location.name;
  locationRegion.textContent = location.region;
  temperatureOutput.textContent = `${weather.temperature.toFixed(1)} ${weather.units.temperature}`;
  humidityOutput.textContent = weather.humidity !== null ? `${weather.humidity.toFixed(0)}${weather.units.humidity}` : 'N/A';
  windSpeedOutput.textContent = `${weather.windspeed.toFixed(1)} ${weather.units.windspeed}`;
  localTimeOutput.textContent = formatLocalTime(weather.time);
  dashboard.classList.remove('hidden');
}

function formatLocalTime(timeString) {
  try {
    const date = new Date(timeString);
    return date.toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch {
    return timeString;
  }
}

function showStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message';
  if (type === 'error') {
    statusMessage.classList.add('error');
  }
}

function clearDashboard() {
  dashboard.classList.add('hidden');
  temperatureOutput.textContent = '--';
  humidityOutput.textContent = '--';
  windSpeedOutput.textContent = '--';
  localTimeOutput.textContent = '--';
  locationName.textContent = '';
  locationRegion.textContent = '';
}
