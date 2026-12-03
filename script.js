
// Select the required HTML elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const message = document.getElementById("message");

// Handle city search form submission
searchForm.addEventListener("submit", function (event) {

    // Prevent the browser from reloading the page
    event.preventDefault();

    // Get the city name and remove extra spaces
    const cityName = cityInput.value.trim();

    // Check whether the input is empty
    if (cityName === "") {
        showMessage("لطفاً نام شهر را وارد کنید.");
        cityInput.focus();
        return;
    }

    // Clear previous messages
    clearMessage();

    // Display the submitted city name for testing
    showMessage(`جستجوی شهر «${cityName}» آماده است.`, "success");

});

// Display a message to the user
function showMessage(text, type = "error") {

    message.textContent = text;

    // Set message color based on its type
    if (type === "success") {
        message.style.color = "#16834a";
    } else {
        message.style.color = "#d64545";
    }
}

// Clear the message area
function clearMessage() {
    message.textContent = "";
}
