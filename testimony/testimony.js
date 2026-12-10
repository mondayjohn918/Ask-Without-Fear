// 1. Find the elements we need
const form = document.getElementById("testimony-form");
const anonSwitch = document.getElementById("anonymous");
const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("name");
const nameError = document.getElementById("name-error");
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


// 3. Live character counter, and clear errors as the person types
testimonyBox.addEventListener("input", function () {
    charCount.textContent = testimonyBox.value.length + " / 3000";
    if (testimonyBox.value.trim()) {
        testimonyError.hidden = true;
        testimonyBox.classList.remove("invalid");
    }
});

nameInput.addEventListener("input", function () {
    if (nameInput.value.trim()) {
        nameError.hidden = true;
        nameInput.classList.remove("invalid");
    }
});


// 4. Show the thank-you screen, or bring the form back
function showThanks() {
    form.hidden = true;
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    thanks.focus({ preventScroll: true });
}

sendAnother.addEventListener("click", function () {
    form.reset();
    nameField.classList.remove("is-hidden");
    charCount.textContent = "0 / 3000";
    messageBox.hidden = true;
    thanks.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
});


// 5. Check the form, then send it without leaving the page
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
    if (!testimonyBox.value.trim()) {
        testimonyError.hidden = false;
        testimonyBox.classList.add("invalid");
        ok = false;
    }
    if (!ok) {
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
