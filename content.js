// Inject CSS to force YouTube grid to collapse correctly when elements are hidden
const gridFixStyle = document.createElement("style");
gridFixStyle.textContent = `
    ytd-rich-grid-row, #contents.ytd-rich-grid-row {
        display: contents !important;
    }
`;
document.documentElement.appendChild(gridFixStyle);

function getDurationInMinutes(timeString) {
    const parts = timeString.split(":").map(Number);

    let totalSeconds = 0;

    if (parts.length === 2) {
        totalSeconds =
            parts[0] * 60 +
            parts[1];
    }
    else if (parts.length === 3) {
        totalSeconds =
            parts[0] * 3600 +
            parts[1] * 60 +
            parts[2];
    }

    return totalSeconds / 60;
}

function shouldBlockVideos(settings) {

    const path = window.location.pathname;

    if (path === "/") {
        return settings.hideHome !== false;
    }

    if (path.startsWith("/feed/history")) {
        return settings.hideHistory;
    }

    if (path.startsWith("/results")) {
        return settings.hideSearch;
    }

    if (path.startsWith("/watch")) {
        return settings.hideWatch !== false;
    }

    if (
        path.startsWith("/@") ||
        path.startsWith("/channel/") ||
        path.startsWith("/c/")
    ) {
        return !!(settings.hideChannel || settings.ch);
    }

    return false;
}

function scanVideos() {

    chrome.storage.local.get(
        [
            "maxDuration",
            "hideHome",
            "hideHistory",
            "hideSearch",
            "hideChannel",
            "hideWatch",
            "ch"
        ],
        (settings) => {

            if (!settings.maxDuration) {
                console.log("No max duration selected");
                return;
            }

            console.log(settings);
            console.log("Should block:", shouldBlockVideos(settings));

            if (!shouldBlockVideos(settings)) {
                return;
            }

            const maxDuration = settings.maxDuration;

            const durations =
                document.getElementsByClassName("ytBadgeShapeText");

            console.log("Found durations:", durations.length);

            for (let i = 0; i < durations.length; i++) {

                const durationText =
                    durations[i].textContent.trim();

                const durationMinutes =
                    getDurationInMinutes(durationText);

                console.log(
                    "Duration:",
                    durationText,
                    "Minutes:",
                    durationMinutes
                );

                if (durationMinutes > maxDuration) {

                    const videoCard =
    durations[i].closest("ytd-rich-item-renderer") ||   // Home
    durations[i].closest("ytd-video-renderer") ||       // Search
    durations[i].closest("ytd-grid-video-renderer") ||  // Some channel layouts
    durations[i].closest("yt-lockup-view-model") ||     // History
    durations[i].closest("ytd-compact-video-renderer") || // Watch sidebar
    durations[i].closest("ytd-playlist-panel-video-renderer"); // Playlist sidebar
                    console.log(
                        "Trying to hide:",
                        durationText,
                        videoCard
                    );

                    if (videoCard) {
                        videoCard.style.display = "none";
                        console.log("Hidden!");
                    } else {
                        console.log(
                            "Could not find parent renderer for:",
                            durationText
                        );
                    }
                }
            }
        }
    );
}

let timeout;

window.addEventListener("scroll", () => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
        scanVideos();
    }, 250);
});

// Observe DOM updates to catch dynamically loaded videos
const observer = new MutationObserver(() => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        scanVideos();
    }, 250);
});
observer.observe(document.body, {
    childList: true,
    subtree: true
});

scanVideos();