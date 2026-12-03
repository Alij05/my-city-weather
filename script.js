
// Select HTML elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const message = document.getElementById("message");
const cityResults = document.getElementById("city-results");
const cityList = document.getElementById("city-list");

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
            selectCity(data.results[0]);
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

        card.addEventListener("click", () => {
            selectCity(city);
        });

        cityList.appendChild(card);
    });

    cityResults.classList.remove("hidden");
}

// Handle selected city
function selectCity(city) {
    // Store selected city for the next development stage
    window.selectedCity = city;

    hideCityResults();

    showMessage(
        `شهر ${city.name} انتخاب شد.`,
        "success"
    );

    console.log("Selected city:", city);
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
    searchButton.textContent = isLoading ? "در حال جستجو..." : "جستجو";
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
