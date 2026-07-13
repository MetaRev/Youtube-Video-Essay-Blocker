const addBtn = document.getElementById("addBtn");
const advancedSettings = document.getElementById("advancedSettings");

addBtn.addEventListener("click", () => {
    advancedSettings.hidden = !advancedSettings.hidden;
    addBtn.textContent = advancedSettings.hidden ? "+" : "−";
});

const lightBtn = document.getElementById("lightBtn");
const darkBtn = document.getElementById("darkBtn");

lightBtn.addEventListener("click", () => {
    document.body.classList.remove("dark");
    chrome.storage.local.set({ theme: "light" });
});

darkBtn.addEventListener("click", () => {
    document.body.classList.add("dark");
    chrome.storage.local.set({ theme: "dark" });
});

chrome.storage.local.get("theme", (data) => {
    if (data.theme === "dark") {
        document.body.classList.add("dark");
    }
});

function reloadCurrentTab() {
    chrome.tabs.query(
        { active: true, currentWindow: true },
        (tabs) => {
            if (tabs[0]) {
                chrome.tabs.reload(tabs[0].id);
            }
        }
    );
}

const timeLimits = document.querySelectorAll(".time-limit");

timeLimits.forEach(box => {
    box.addEventListener("change", () => {

        if (box.checked) {

            timeLimits.forEach(otherBox => {
                if (otherBox !== box) {
                    otherBox.checked = false;
                }
            });

            chrome.storage.local.set({
                maxDuration: parseInt(box.value)
            }, reloadCurrentTab);

        } else {

            chrome.storage.local.remove(
                "maxDuration",
                reloadCurrentTab
            );

        }
    });
});

chrome.storage.local.get("maxDuration", (data) => {
    if (data.maxDuration) {
        timeLimits.forEach(box => {
            if (parseInt(box.value) === data.maxDuration) {
                box.checked = true;
            }
        });
    }
});

const advancedOptions = [
    "hideHome",
    "hideHistory",
    "hideSearch",
    "hideChannel",
    "hideWatch",
    "ch"
];

advancedOptions.forEach(id => {

    const checkbox = document.getElementById(id);

    if (!checkbox) return;

    chrome.storage.local.get(id, (data) => {
        if (data[id] !== undefined) {
            checkbox.checked = data[id];
        } else {
            checkbox.checked = (id === "hideHome" || id === "hideWatch");
        }
    });

    checkbox.addEventListener("change", () => {

        chrome.storage.local.set({
            [id]: checkbox.checked
        }, reloadCurrentTab);

    });
});