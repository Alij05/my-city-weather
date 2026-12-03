
// Select HTML elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const message = document.getElementById("message");
const cityResults = document.getElementById("city-results");
const cityList = document.getElementById("city-list");
const weatherSection = document.getElementById("weather-section");
const currentWeather = document.getElementById("current-weather");

// Store the selected city
let selectedCity = null;

// Define weather cache settings
const CACHE_DURATION = 30 * 60 * 1000;
const WEATHER_CACHE_KEY = "weatherCache";

// Load the saved temperature unit
let temperatureUnit = localStorage.getItem("temperatureUnit") || "celsius";

// Define recent cities storage settings
const RECENT_CITIES_KEY = "recentCities";
const MAX_RECENT_CITIES = 5;

// Map WMO weather codes to Persian descriptions and SVG icon types
const weatherConditions = {
    0: { description: "صاف", icon: "sun" },
    1: { description: "کمی ابری", icon: "partly-cloudy" },
    2: { description: "کمی ابری", icon: "partly-cloudy" },
    3: { description: "ابری", icon: "cloud" },
    45: { description: "مه", icon: "fog" },
    48: { description: "مه", icon: "fog" },
    51: { description: "نم نم باران", icon: "drizzle" },
    53: { description: "نم نم باران", icon: "drizzle" },
    55: { description: "نم نم باران", icon: "drizzle" },
    56: { description: "نم نم باران", icon: "drizzle" },
    57: { description: "نم نم باران", icon: "drizzle" },
    61: { description: "باران", icon: "rain" },
    63: { description: "باران", icon: "rain" },
    65: { description: "باران", icon: "rain" },
    66: { description: "باران", icon: "rain" },
    67: { description: "باران", icon: "rain" },
    71: { description: "برف", icon: "snow" },
    73: { description: "برف", icon: "snow" },
    75: { description: "برف", icon: "snow" },
    77: { description: "برف", icon: "snow" },
    80: { description: "رگبار باران", icon: "showers" },
    81: { description: "رگبار باران", icon: "showers" },
    82: { description: "رگبار باران", icon: "showers" },
    85: { description: "رگبار برف", icon: "snow-showers" },
    86: { description: "رگبار برف", icon: "snow-showers" },
    95: { description: "رعد و برق", icon: "thunderstorm" },
    96: { description: "رعد و برق", icon: "thunderstorm" },
    99: { description: "رعد و برق", icon: "thunderstorm" }
};

// Retrieve cached weather data, including expired data
function getCachedWeather(city) {
    const cache = JSON.parse(
        localStorage.getItem(WEATHER_CACHE_KEY) || "{}"
    );

    const cityKey = `${city.latitude},${city.longitude}`;
    const cachedItem = cache[cityKey];

    if (!cachedItem) {
        return null;
    }

    return {
        data: cachedItem.data,
        isExpired: Date.now() - cachedItem.timestamp > CACHE_DURATION
    };
}

// Save weather data in local storage
function saveCachedWeather(city, data) {
    const cache = JSON.parse(
        localStorage.getItem(WEATHER_CACHE_KEY) || "{}"
    );

    const cityKey = `${city.latitude},${city.longitude}`;

    cache[cityKey] = {
        timestamp: Date.now(),
        data: data
    };

    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(cache));
}

// Retrieve recently searched cities
function getRecentCities() {
    return JSON.parse(
        localStorage.getItem(RECENT_CITIES_KEY) || "[]"
    );
}

// Save a city to the recent cities list
function saveRecentCity(city) {
    let recentCities = getRecentCities();

    const cityKey = `${city.latitude},${city.longitude}`;

    recentCities = recentCities.filter(
        item => `${item.latitude},${item.longitude}` !== cityKey
    );

    recentCities.unshift(city);
    recentCities = recentCities.slice(0, MAX_RECENT_CITIES);

    localStorage.setItem(
        RECENT_CITIES_KEY,
        JSON.stringify(recentCities)
    );

    displayRecentCities();
}

// Display recently searched cities
function displayRecentCities() {
    const section = document.getElementById("recent-cities-section");
    const list = document.getElementById("recent-cities-list");

    const recentCities = getRecentCities();

    list.innerHTML = "";

    if (recentCities.length === 0) {
        section.classList.add("hidden");
        return;
    }

    recentCities.forEach(city => {
        const button = document.createElement("button");

        button.className = "recent-city-button";
        button.type = "button";
        button.textContent = `${city.name}${city.country ? `، ${city.country}` : ""}`;

        button.addEventListener("click", () => {
            selectCity(city);
        });

        list.appendChild(button);
    });

    section.classList.remove("hidden");
}

// Convert Celsius temperature to the selected unit
function convertTemperature(value) {
    if (temperatureUnit === "fahrenheit") {
        return (value * 9 / 5) + 32;
    }

    return value;
}

// Format temperature with the selected unit
function formatTemperature(value) {
    return `${Math.round(convertTemperature(value))}°${temperatureUnit === "celsius" ? "C" : "F"}`;
}

// Generate consistent SVG weather icons
function getWeatherIcon(type, className = "") {
    const icons = {
        sun: `
            <circle cx="32" cy="32" r="11"/>
            <path d="M32 5V12 M32 52V59 M5 32H12 M52 32H59
            M12.9 12.9L18 18 M46 46L51.1 51.1
            M51.1 12.9L46 18 M18 46L12.9 51.1"/>
        `,

        "partly-cloudy": `
            <circle cx="43" cy="19" r="9"/>
            <path d="M43 3V7 M43 31V35 M27 19H31
            M55 19H59 M32 8L35 11 M51 27L54 30"/>
            <path d="M15 49H47C54 49 58 45 58 39
            C58 33 53 29 47 29C44 20 34 17 27 23
            C21 24 18 29 18 34C10 34 7 39 7 43
            C7 47 10 49 15 49Z"/>
        `,

        cloud: `
            <path d="M15 49H47C54 49 58 45 58 39
            C58 33 53 29 47 29C44 20 34 17 27 23
            C21 24 18 29 18 34C10 34 7 39 7 43
            C7 47 10 49 15 49Z"/>
        `,

        fog: `
            <path d="M15 35H47C54 35 58 31 58 25
            C58 19 53 15 47 15C44 6 34 3 27 9
            C21 10 18 15 18 20C10 20 7 25 7 29
            C7 33 10 35 15 35Z"/>
            <path d="M9 43H55 M15 51H49"/>
        `,

        drizzle: `
            <path d="M15 36H47C54 36 58 32 58 26
            C58 20 53 16 47 16C44 7 34 4 27 10
            C21 11 18 16 18 21C10 21 7 26 7 30
            C7 34 10 36 15 36Z"/>
            <path d="M23 43L20 49 M35 43L32 49 M47 43L44 49"/>
        `,

        rain: `
            <path d="M15 34H47C54 34 58 30 58 24
            C58 18 53 14 47 14C44 5 34 2 27 8
            C21 9 18 14 18 19C10 19 7 24 7 28
            C7 32 10 34 15 34Z"/>
            <path d="M21 42L16 51 M34 42L29 51 M47 42L42 51"/>
        `,

        snow: `
            <path d="M15 33H47C54 33 58 29 58 23
            C58 17 53 13 47 13C44 4 34 1 27 7
            C21 8 18 13 18 18C10 18 7 23 7 27
            C7 31 10 33 15 33Z"/>
            <path d="M19 43V53 M14 48H24 M15 44L23 52 M23 44L15 52
            M43 43V53 M38 48H48 M39 44L47 52 M47 44L39 52"/>
        `,

        showers: `
            <path d="M15 34H47C54 34 58 30 58 24
            C58 18 53 14 47 14C44 5 34 2 27 8
            C21 9 18 14 18 19C10 19 7 24 7 28
            C7 32 10 34 15 34Z"/>
            <path d="M21 42L16 51 M34 42L29 51 M47 42L42 51"/>
        `,

        "snow-showers": `
            <path d="M15 34H47C54 34 58 30 58 24
            C58 18 53 14 47 14C44 5 34 2 27 8
            C21 9 18 14 18 19C10 19 7 24 7 28
            C7 32 10 34 15 34Z"/>
            <path d="M22 43V53 M17 48H27 M18 44L26 52 M26 44L18 52
            M43 43V53 M38 48H48 M39 44L47 52 M47 44L39 52"/>
        `,

        thunderstorm: `
            <path d="M15 33H47C54 33 58 29 58 23
            C58 17 53 13 47 13C44 4 34 1 27 7
            C21 8 18 13 18 18C10 18 7 23 7 27
            C7 31 10 33 15 33Z"/>
            <path d="M34 36L25 48H33L29 59L43 44H35L40 36"/>
        `,

        unknown: `
            <circle cx="32" cy="32" r="22"/>
            <path d="M25 25C25 16 40 16 40 25
            C40 31 32 32 32 39 M32 46V47"/>
        `
    };

    return `
        <svg
            class="${className}"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            ${icons[type] || icons.unknown}
        </svg>
    `;
}

// Search for cities using Open-Meteo Geocoding API
async function searchCity(cityName) {
    // Request city information from the API
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=5&language=fa&format=json`;

    try {
        setLoading(true);
        clearMessage();
        hideCityResults();

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Geocoding request failed");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            showMessage("شهری با این نام پیدا نشد.");
            return;
        }

        if (data.results.length === 1) {
            await selectCity(data.results[0]);
            return;
        }

        displayCityResults(data.results);

    } catch (error) {
        showMessage("خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.");
        console.error(error);

    } finally {
        setLoading(false);
    }
}

// Display city search results
function displayCityResults(cities) {
    cityList.innerHTML = "";

    cities.forEach(city => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "city-card";

        const cityInfo = document.createElement("div");
        cityInfo.className = "city-info";

        const cityName = document.createElement("span");
        cityName.className = "city-name";
        cityName.textContent = city.name;

        const cityLocation = document.createElement("span");
        cityLocation.className = "city-location";

        const locationParts = [
            city.admin1,
            city.country
        ].filter(Boolean);

        cityLocation.textContent = locationParts.join("، ");

        const arrow = document.createElement("span");
        arrow.className = "city-arrow";
        arrow.textContent = "←";

        cityInfo.append(cityName, cityLocation);
        card.append(cityInfo, arrow);

        card.addEventListener("click", async () => {
            await selectCity(city);
        });

        cityList.appendChild(card);
    });

    cityResults.classList.remove("hidden");
}

// Handle selected city and retrieve its weather
async function selectCity(city) {
    selectedCity = city;

    hideCityResults();
    clearMessage();
    saveRecentCity(city);

    await fetchWeather(city);
}

// Fetch weather data and use stale cache if the network fails
async function fetchWeather(city) {
    setLoading(true);
    clearMessage();

    const cachedData = getCachedWeather(city);

    try {
        // Use fresh cached data when available
        if (cachedData && !cachedData.isExpired) {
            displayCurrentWeather(city, cachedData.data);
            return;
        }

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("weather-api-error");
        }

        const data = await response.json();

        if (!data.current || !data.daily || !data.daily.time) {
            throw new Error("invalid-weather-data");
        }

        saveCachedWeather(city, data);
        displayCurrentWeather(city, data);

    } catch (error) {
        console.error("Weather request failed:", error);

        // Display expired cached data when the request fails
        if (cachedData) {
            displayCurrentWeather(city, cachedData.data);
            showMessage("اتصال به سرور برقرار نشد؛ آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود.", "success");
        } else if (error.message === "invalid-weather-data") {
            showMessage("اطلاعات آب‌وهوا دریافت‌شده معتبر نیست.");
        } else {
            showMessage("دریافت اطلاعات آب‌وهوا ناموفق بود. اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید.");
        }

    } finally {
        setLoading(false);
    }
}

// Display current weather information
function displayCurrentWeather(city, data) {
    const current = data.current;

    // Get weather description and icon
    const condition = weatherConditions[current.weather_code] || {
        description: "نامشخص",
        icon: "❔"
    };

    // Display city information
    document.getElementById("weather-city").textContent = city.name;
    document.getElementById("weather-country").textContent = city.country || "";

    // Display current temperature
    document.getElementById("current-temperature").textContent =
        formatTemperature(current.temperature_2m);

    // Display apparent temperature
    document.getElementById("apparent-temperature").textContent =
        formatTemperature(current.apparent_temperature);

    // Display humidity
    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    // Display wind speed
    document.getElementById("wind-speed").textContent =
        `${current.wind_speed_10m} km/h`;

    // Display weather condition
    document.getElementById("weather-description").textContent =
        condition.description;

    document.getElementById("weather-icon").innerHTML =
        getWeatherIcon(condition.icon, "current-weather-icon");

    // Apply day or night class
    currentWeather.classList.remove("day", "night");
    currentWeather.classList.add(
        current.is_day === 1 ? "day" : "night"
    );

    // Display local weather update time
    document.getElementById("weather-time").textContent =
        `آخرین به‌روزرسانی: ${current.time.replace("T", " ")}`;

    // Show weather card
    weatherSection.classList.remove("hidden");

    // Display seven-day forecast
    displayForecast(data.daily);
}

// Display seven-day weather forecast
function displayForecast(daily) {

    const forecastList = document.getElementById("forecast-list");
    const forecastSection = document.getElementById("forecast-section");

    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {

        const condition = weatherConditions[daily.weather_code[index]] || {
            description: "نامشخص",
            icon: "unknown"
        };

        // Format the day name in Persian
        const dayName = index === 0
            ? "امروز"
            : new Date(`${date}T12:00:00`).toLocaleDateString(
                "fa-IR",
                { weekday: "long" }
            );

        const card = document.createElement("article");
        card.className = "forecast-card";

        const day = document.createElement("span");
        day.className = "forecast-day";
        day.textContent = dayName;

        const icon = document.createElement("div");
        icon.innerHTML = getWeatherIcon(condition.icon, "forecast-icon");

        const temperatures = document.createElement("div");
        temperatures.className = "forecast-temperatures";

        const maxTemp = document.createElement("span");
        maxTemp.className = "forecast-max";
        maxTemp.textContent = formatTemperature(daily.temperature_2m_max[index]);

        const minTemp = document.createElement("span");
        minTemp.className = "forecast-min";
        minTemp.textContent = formatTemperature(daily.temperature_2m_min[index]);

        const precipitation = document.createElement("span");
        precipitation.className = "forecast-precipitation";
        precipitation.textContent =
            `احتمال بارش: ${daily.precipitation_probability_max[index] ?? "--"}٪`;

        temperatures.append(maxTemp, minTemp);

        card.append(day, icon, temperatures, precipitation);

        forecastList.appendChild(card);
    });

    forecastSection.classList.remove("hidden");
}

// Display an application feedback message
function showMessage(message, type = "error") {
    const messageElement = document.getElementById("message");

    messageElement.textContent = message;
    messageElement.classList.remove("hidden");

    messageElement.classList.toggle("message-error", type === "error");
    messageElement.classList.toggle("message-success", type === "success");
}

// Clear the application feedback message
function clearMessage() {
    const messageElement = document.getElementById("message");

    messageElement.textContent = "";
    messageElement.classList.add("hidden");
    messageElement.classList.remove("message-error", "message-success");
}

// Hide city results
function hideCityResults() {
    cityResults.classList.add("hidden");
    cityList.innerHTML = "";
}

// Manage loading state
// Toggle the search button loading state
function setLoading(isLoading) {
    const button = document.getElementById("search-button");

    button.disabled = isLoading;
    button.textContent = isLoading ? "در حال دریافت..." : "جستجو";
}

// Handle search form submission
searchForm.addEventListener("submit", async function (event) {
    // Prevent page reload
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        hideCityResults();
        showMessage("لطفاً نام شهر را وارد کنید.");
        cityInput.focus();
        return;
    }

    await searchCity(cityName);
});

// Update temperature unit and refresh displayed weather
function changeTemperatureUnit(unit) {
    temperatureUnit = unit;

    localStorage.setItem("temperatureUnit", unit);

    document.getElementById("celsius-button").classList.toggle(
        "active",
        unit === "celsius"
    );

    document.getElementById("fahrenheit-button").classList.toggle(
        "active",
        unit === "fahrenheit"
    );

    if (selectedCity) {
        const cachedData = getCachedWeather(selectedCity);

        if (cachedData) {
            displayCurrentWeather(selectedCity, cachedData.data);
        }
    }
}

// Handle temperature unit button clicks
document.getElementById("celsius-button").addEventListener("click", () => {
    changeTemperatureUnit("celsius");
});

document.getElementById("fahrenheit-button").addEventListener("click", () => {
    changeTemperatureUnit("fahrenheit");
});

// Restore the saved temperature unit on page load
changeTemperatureUnit(temperatureUnit);

// Display saved recent cities on page load
displayRecentCities();