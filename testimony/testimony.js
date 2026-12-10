// 1. Find the elements we need
const form = document.getElementById("testimony-form");
const anonSwitch = document.getElementById("anonymous");
const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("name");
const nameError = document.getElementById("name-error");
const roleSelect = document.getElementById("role");
const roleError = document.getElementById("role-error");
const testimonyBox = document.getElementById("testimony");
const testimonyError = document.getElementById("testimony-error");
const charCount = document.getElementById("char-count");
const messageBox = document.getElementById("form-message");
const submitButton = form.querySelector(".rh-submit");
const thanks = document.getElementById("thanks");
const sendAnother = document.getElementById("send-another");


// 2. Hide the name box when the person chooses to stay anonymous
anonSwitch.addEventListener("change", function () {
    nameField.classList.toggle("is-hidden", anonSwitch.checked);
    if (anonSwitch.checked) {
        nameError.hidden = true;
        nameInput.classList.remove("invalid");
    }
});


// 3. Country and state: fill the country list, then show the matching states
const countrySelect = document.getElementById("country");
const stateField = document.getElementById("state-field");
const stateLabel = document.getElementById("state-label");
const stateSelect = document.getElementById("state");
const stateText = document.getElementById("state-text");

function addOption(select, text) {
    const option = document.createElement("option");
    option.value = text;
    option.textContent = text;
    select.appendChild(option);
}

// places.js holds the lists; if it ever fails to load, the rest of the form still works
const hasPlaces = typeof COUNTRIES !== "undefined" && typeof STATES !== "undefined";

if (hasPlaces) {
    TOP_COUNTRIES.forEach(function (name) { addOption(countrySelect, name); });
    const divider = document.createElement("option");
    divider.disabled = true;
    divider.textContent = "──────────";
    countrySelect.appendChild(divider);
    COUNTRIES.filter(function (name) { return !TOP_COUNTRIES.includes(name); })
        .forEach(function (name) { addOption(countrySelect, name); });
}

function updateStates() {
    const country = countrySelect.value;
    const states = hasPlaces ? STATES[country] : null;

    stateSelect.length = 1;
    stateText.value = "";

    if (country === "Not stated") {
        stateField.classList.add("is-hidden");
        return;
    }

    stateField.classList.remove("is-hidden");

    if (states) {
        stateLabel.textContent = states.label;
        stateLabel.htmlFor = "state";
        stateSelect.options[0].textContent = "Choose your " + states.label.toLowerCase();
        states.list.forEach(function (name) { addOption(stateSelect, name); });
        stateSelect.hidden = false;
        stateText.hidden = true;
    } else {
        stateLabel.textContent = "State / region";
        stateLabel.htmlFor = "state-text";
        stateSelect.hidden = true;
        stateText.hidden = false;
    }
}

countrySelect.addEventListener("change", updateStates);


// 4. Live character counter, and clear errors as the person types
testimonyBox.addEventListener("input", function () {
    charCount.textContent = testimonyBox.value.length + " / 3000";
    if (testimonyBox.value.trim()) {
        testimonyError.hidden = true;
        testimonyBox.classList.remove("invalid");
    }
});

roleSelect.addEventListener("change", function () {
    if (roleSelect.value) {
        roleError.hidden = true;
        roleSelect.classList.remove("invalid");
    }
});

nameInput.addEventListener("input", function () {
    if (nameInput.value.trim()) {
        nameError.hidden = true;
        nameInput.classList.remove("invalid");
    }
});


// 5. Show the thank-you screen, or bring the form back
function showThanks() {
    form.hidden = true;
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    thanks.focus({ preventScroll: true });
}

sendAnother.addEventListener("click", function () {
    form.reset();
    nameField.classList.remove("is-hidden");
    updateStates();
    charCount.textContent = "0 / 3000";
    messageBox.hidden = true;
    thanks.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
});


// 6. Check the form, then send it without leaving the page
form.addEventListener("submit", async function (event) {

    event.preventDefault();
    messageBox.hidden = true;

    const anonymous = anonSwitch.checked;
    let ok = true;

    if (!anonymous && !nameInput.value.trim()) {
        nameError.hidden = false;
        nameInput.classList.add("invalid");
        ok = false;
    }
    if (!roleSelect.value) {
        roleError.hidden = false;
        roleSelect.classList.add("invalid");
        ok = false;
    }
    if (!testimonyBox.value.trim()) {
        testimonyError.hidden = false;
        testimonyBox.classList.add("invalid");
        ok = false;
    }
    if (!ok) {
        messageBox.textContent = "Please fill in the fields marked * before sending.";
        messageBox.className = "rh-message error";
        messageBox.hidden = false;
        (form.querySelector(".invalid") || testimonyBox).focus();
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
        const formData = new FormData(form);

        // Anonymous testimonies are sent with no name at all
        formData.set("name", anonymous ? "Anonymous" : nameInput.value.trim());
        formData.set("anonymous", anonymous ? "Yes" : "No");
        if (!formData.has("may_share")) formData.set("may_share", "No");
        if (!stateSelect.hidden) {
            formData.set("state", stateSelect.value);
        } else {
            formData.set("state", stateText.value.trim() || "Not stated");
        }

        const response = await fetch(form.action, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(Object.fromEntries(formData))
        });

        const result = await response.json();

        if (result.success) {
            showThanks();
        } else {
            messageBox.textContent = "Sorry, something went wrong and your testimony was not sent. Please try again.";
            messageBox.className = "rh-message error";
            messageBox.hidden = false;
        }

    } catch (error) {
        messageBox.textContent = "We could not connect. Please check your internet and try again.";
        messageBox.className = "rh-message error";
        messageBox.hidden = false;
    }

    submitButton.disabled = false;
    submitButton.textContent = "Send My Testimony";
});
