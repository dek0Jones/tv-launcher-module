/**
 * TV Launcher - TizenBrew Module User Script
 * Injected into the launcher page loaded by TizenBrew.
 * Routes app launches through the TV-local bridge (service.js on :8090).
 */
(function () {
    "use strict";

    // Tell the page how to launch apps
    window.TV_LAUNCH_BRIDGE = "http://127.0.0.1:8090/launch/";

    // Override the page's launch function if the page defines one
    function tryWire() {
        if (window.LauncherApp && typeof window.LauncherApp.launchApp === "function") {
            var orig = window.LauncherApp.launchApp;
            window.LauncherApp.launchApp = function (appId) {
                try {
                    fetch(window.TV_LAUNCH_BRIDGE + encodeURIComponent(appId));
                } catch (e) { /* ignore */ }
            };
            console.log("TV Launcher: launch bridge wired");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", tryWire);
    } else {
        tryWire();
    }

    console.log("TV Launcher userScript loaded");
})();
