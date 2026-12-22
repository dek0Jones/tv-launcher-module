/**
 * Settings persistence using Tizen Web Storage API.
 * Falls back to window.localStorage when not on Tizen (for dev/testing).
 */
var Storage = (function() {
    "use strict";

    var PREFIX = "tvlauncher_";

    function isTizen() {
        return typeof tizen !== "undefined";
    }

    function setItem(key, value) {
        try {
            var serialized = JSON.stringify(value);
            localStorage.setItem(PREFIX + key, serialized);
        } catch (e) {
            console.warn("Storage.setItem failed for " + key + ":", e);
        }
    }

    function getItem(key, defaultValue) {
        try {
            var raw = localStorage.getItem(PREFIX + key);
            if (raw === null || raw === undefined) return defaultValue;
            return JSON.parse(raw);
        } catch (e) {
            console.warn("Storage.getItem failed for " + key + ":", e);
            return defaultValue;
        }
    }

    function removeItem(key) {
        try {
            localStorage.removeItem(PREFIX + key);
        } catch (e) {
            console.warn("Storage.removeItem failed for " + key + ":", e);
        }
    }

    function clearAll() {
        try {
            var keys = [];
            for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (k && k.indexOf(PREFIX) === 0) keys.push(k);
            }
            for (var j = 0; j < keys.length; j++) {
                localStorage.removeItem(keys[j]);
            }
        } catch (e) {
            console.warn("Storage.clearAll failed:", e);
        }
    }

    return {
        setItem: setItem,
        getItem: getItem,
        removeItem: removeItem,
        clearAll: clearAll,
        isTizen: isTizen
    };
})();
