/**
 * TV Launcher - TizenBrew Module User Script
 * Injected into the launcher page running in TizenBrew's webview.
 * Handles Samsung remote control key events.
 */
(function() {
    "use strict";

    // Track current state
    var currentMode = "launcher"; // "launcher" | "settings"
    var isMoving = false;

    // Forward key events to the launcher page
    document.addEventListener("keydown", function(e) {
        // Let the launcher page handle its own keys
        // But intercept specific keys for TizenBrew integration
        
        // RETURN/BACK key - go back to TizenBrew menu if in settings
        if (e.keyCode === 8 || e.keyCode === 27 || e.keyCode === 461) {
            // If in settings mode, let the page handle it
            // Otherwise, this will exit to TizenBrew
        }
        
        // ENTER key - handled by the page
        // Arrow keys - handled by the page
        
    }, true);

    // Listen for messages from the launcher page
    window.addEventListener("message", function(e) {
        if (e.data && e.data.type === "tizenbrew") {
            switch(e.data.action) {
                case "launchApp":
                    // Use TizenBrew's app launching capability
                    if (window.h5vcc && window.h5vcc.navigation) {
                        window.h5vcc.navigation.launchApp(e.data.appId);
                    }
                    break;
                case "exitToTizenBrew":
                    // Navigate back to TizenBrew
                    window.location.href = "tizenbrew://home";
                    break;
            }
        }
    });

    console.log("TV Launcher module loaded");
})();
