/**
 * TV Launcher - TizenBrew Module User Script (v2)
 * Wires app launches through the TV-local bridge; reports bridge status on the page.
 */
(function () {
    "use strict";

    window.TV_LAUNCH_BRIDGE = "http://127.0.0.1:8090/launch/";
    window.TV_BRIDGE_BASE = "http://127.0.0.1:8090";

    function tryWire() {
        // Probe the bridge; if alive, wire launches through it
        fetch(window.TV_BRIDGE_BASE + "/apps").then(function (r) {
            if (!r.ok) throw new Error("bridge status " + r.status);
            return r.json();
        }).then(function (apps) {
            console.log("TV Launcher: bridge alive,", Object.keys(apps).length, "apps");
            window.TV_BRIDGE_OK = true;
        }).catch(function (e) {
            console.warn("TV Launcher: bridge NOT reachable:", e);
            window.TV_BRIDGE_OK = false;
        });

        if (window.LauncherApp && typeof window.LauncherApp.launchApp === "function") {
            window.LauncherApp.launchApp = function (appId) {
                var d = (typeof window.dbg === "function") ? window.dbg : function (m) { console.log("[TV Launcher]", m); };
                d("userScript override FIRED for " + appId + " (TV_BRIDGE_OK=" + window.TV_BRIDGE_OK + ")");
                if (window.TV_BRIDGE_OK) {
                    fetch(window.TV_LAUNCH_BRIDGE + encodeURIComponent(appId))
                        .then(function (r) { d("userScript bridge HTTP " + r.status); return r.text(); })
                        .then(function (t) { d("userScript bridge said: " + t); })
                        .catch(function (e) { d("userScript bridge FAILED: " + (e && e.message || e)); });
                } else {
                    d("userScript: bridge down - cannot launch " + appId);
                }
            };
            d("TV Launcher: launch wired through bridge");
        } else {
            (typeof window.dbg === "function" ? window.dbg : function (m) { console.log("[TV Launcher]", m); })("userScript: LauncherApp.launchApp NOT found at wire time");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", tryWire);
    } else {
        tryWire();
    }

    console.log("TV Launcher userScript v2 loaded");
})();
