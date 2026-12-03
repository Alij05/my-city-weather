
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

// Weather code mapping
const weatherConditions = {
    0: { description: "صاف", icon: "☀️" },
    1: { description: "کمی ابری", icon: "🌤️" },
    2: { description: "کمی ابری", icon: "⛅" },
    3: { description: "ابری", icon: "☁️" },
    45: { description: "مه", icon: "🌫️" },
    48: { description: "مه", icon: "🌫️" },
    51: { description: "نم نم باران", icon: "🌦️" },
    53: { description: "نم نم باران", icon: "🌦️" },
    55: { description: "نم نم باران", icon: "🌧️" },
    56: { description: "نم نم باران", icon: "🌧️" },
    57: { description: "نم نم باران", icon: "🌧️" },
    61: { description: "باران", icon: "🌧️" },
    63: { description: "باران", icon: "🌧️" },
    65: { description: "باران", icon: "🌧️" },
    66: { description: "باران", icon: "🌧️" },
    67: { description: "باران", icon: "🌧️" },
    71: { description: "برف", icon: "🌨️" },
    73: { description: "برف", icon: "❄️" },
    75: { description: "برف", icon: "❄️" },
    77: { description: "برف", icon: "❄️" },
    80: { description: "رگبار باران", icon: "🌦️" },
    81: { description: "رگبار باران", icon: "🌧️" },
    82: { description: "رگبار باران", icon: "⛈️" },
    85: { description: "رگبار برف", icon: "🌨️" },
    86: { description: "رگبار برف", icon: "🌨️" },
    95: { description: "رعد و برق", icon: "⛈️" },
    96: { description: "رعد و برق", icon: "⛈️" },
    99: { description: "رعد و برق", icon: "⛈️" }
};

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

    await fetchWeather(city);
}

// Fetch current weather data from Open-Meteo
async function fetchWeather(city) {
    // Build the forecast API URL using city coordinates
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto`;

    try {
        setLoading(true);
        clearMessage();

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather request failed");
        }

        const data = await response.json();

        displayCurrentWeather(city, data);

    } catch (error) {
        showMessage("دریافت اطلاعات آب‌وهوا با مشکل مواجه شد.");
        console.error(error);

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
        `${current.temperature_2m} °C`;

    // Display apparent temperature
    document.getElementById("apparent-temperature").textContent =
        `${current.apparent_temperature} °C`;

    // Display humidity
    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    // Display wind speed
    document.getElementById("wind-speed").textContent =
        `${current.wind_speed_10m} km/h`;

    // Display weather condition
    document.getElementById("weather-description").textContent =
        condition.description;

    document.getElementById("weather-icon").textContent =
        condition.icon;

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
}

// Display application messages
function showMessage(text, type = "error") {
    message.textContent = text;

    message.style.color = type === "success"
        ? "#16834a"
        : "#d64545";
}

// Clear application messages
function clearMessage() {
    message.textContent = "";
}

// Hide city results
function hideCityResults() {
    cityResults.classList.add("hidden");
    cityList.innerHTML = "";
}

// Manage loading state
function setLoading(isLoading) {
    searchButton.disabled = isLoading;
    searchButton.textContent = isLoading ? "در حال دریافت..." : "جستجو";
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
