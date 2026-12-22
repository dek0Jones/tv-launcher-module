/**
 * Main launcher application — orchestrates all modules.
 */
var LauncherApp = (function() {
    "use strict";

    var tilesContainer = null;
    var settingsPanel = null;

    function init() {
        // Load settings first
        Settings.load();

        // Get DOM references
        tilesContainer = document.getElementById("tiles");
        settingsPanel = document.getElementById("settings-panel");
        var clockEl = document.getElementById("clock");
        var moveHint = document.getElementById("move-hint");

        // Init background
        Background.init();

        // Init clock
        Clock.init(clockEl);

        // Render tiles
        render();

        // Init navigation
        var tileEls = tilesContainer.querySelectorAll(".tile");
        Navigation.init(tileEls, Settings.get("tileColumns") || 6);

        // Show/hide move hint
        if (moveHint) moveHint.style.display = "none";

        // Tizen lifecycle
        if (typeof tizen !== "undefined") {
            tizen.application.getCurrentApplication().exitRequested = function() {
                Clock.stop();
            };
        }
    }

    function render() {
        if (!tilesContainer) return;

        var tiles = Settings.getVisibleTiles();
        tilesContainer.innerHTML = "";

        for (var i = 0; i < tiles.length; i++) {
            var app = tiles[i];
            var tile = document.createElement("div");
            tile.className = "tile";
            tile.setAttribute("data-app-id", app.id);
            tile.setAttribute("data-index", i);

            // Icon area (colored placeholder with first letter)
            var iconArea = document.createElement("div");
            iconArea.className = "tile-icon";
            iconArea.style.backgroundColor = app.color || "#333";
            iconArea.textContent = app.name.charAt(0);

            // Name
            var nameEl = document.createElement("div");
            nameEl.className = "tile-name";
            nameEl.textContent = app.name;

            // Favorite badge
            if (Settings.isFavorite(app.id)) {
                var badge = document.createElement("div");
                badge.className = "tile-fav";
                badge.textContent = "\u2605";
                tile.appendChild(badge);
            }

            tile.appendChild(iconArea);
            tile.appendChild(nameEl);
            tilesContainer.appendChild(tile);
        }

        // Re-init navigation with new tile elements
        var tileEls = tilesContainer.querySelectorAll(".tile");
        Navigation.init(tileEls, Settings.get("tileColumns") || 6);
    }

    function launchApp(appId) {
        var app = AppRegistry.getAppById(appId);
        if (!app) {
            showToast("App not found");
            return;
        }

        try {
            if (window.TV_LAUNCH_BRIDGE) {
                // TizenBrew module environment — route through the TV-local bridge
                fetch(window.TV_LAUNCH_BRIDGE + encodeURIComponent(app.id));
                showToast("Launching " + app.name + "...");
            } else if (typeof tizen !== "undefined" && tizen.application) {
                // Tizen environment — use application API
                tizen.application.launch(app.id, function(error) {
                    if (error) {
                        console.error("Launch failed for " + app.name + ":", error);
                        showToast("Failed to launch " + app.name);
                    }
                });
            } else {
                // Browser mode — show info about the app
                console.log("App selected: " + app.name + " (" + app.id + ")");
                showToast(app.name + " — launch from TV apps menu");
                
                // Try to open web version if available
                if (app.webUrl) {
                    window.open(app.webUrl, '_blank');
                }
            }
        } catch (e) {
            console.error("Launch error:", e);
            showToast("Error launching " + app.name);
        }
    }

    function showToast(msg) {
        var toast = document.getElementById("toast");
        if (!toast) return;
        toast.textContent = msg;
        toast.style.display = "block";
        setTimeout(function() {
            toast.style.display = "none";
        }, 2500);
    }

    return {
        init: init,
        render: render,
        launchApp: launchApp,
        showToast: showToast
    };
})();
