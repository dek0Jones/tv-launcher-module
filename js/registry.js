/**
 * App Registry — Samsung QN65Q7F verified application IDs
 * IDs sourced from live tv.app_list() query (2026-12-22) + Samsung public app catalog.
 */
var AppRegistry = (function() {
    "use strict";

    var VERIFIED_APPS = [
        { id: "11101200001",  name: "Netflix",          icon: "netflix.png",    color: "#e50914" },
        { id: "3201512006785", name: "Prime Video",      icon: "prime.png",      color: "#00a8e1" },
        { id: "111299001912",  name: "YouTube",          icon: "youtube.png",    color: "#ff0000" },
        { id: "org.tizen.browser", name: "Internet",     icon: "browser.png",    color: "#4285f4" },
        { id: "3201710015016", name: "SmartThings",      icon: "smartthings.png", color: "#15b7ff" },
        { id: "3201710015037", name: "Gallery",          icon: "gallery.png",    color: "#7c4dff" },
        { id: "3201504001965", name: "Tubi",             icon: "tubi.png",       color: "#4ac7d3" },
        { id: "3201901017640", name: "Disney+",          icon: "disney.png",     color: "#0d6efd" },
        { id: "3202006020991", name: "Peacock",          icon: "peacock.png",    color: "#ffd400" },
        { id: "3201606009684", name: "Spotify",          icon: "spotify.png",    color: "#1db954" },
        { id: "3201807016597", name: "Apple TV",         icon: "appletv.png",    color: "#f5f5f7" },
        { id: "3201601007625", name: "Hulu",             icon: "hulu.png",       color: "#1ce783" },
        { id: "3202008021577", name: "TikTok",           icon: "tiktok.png",     color: "#fe2c55" },
        { id: "3202404035028", name: "GameBreaks",       icon: "gamebreaks.png", color: "#ff6b35" },
        { id: "3201710015067", name: "Universal Guide",  icon: "guide.png",      color: "#6c757d" },
        { id: "20182100009",   name: "e-Manual",         icon: "emanual.png",     color: "#adb5bd" }
    ];

    var DEFAULT_ORDER = [
        "11101200001",   // Netflix
        "3201512006785", // Prime Video
        "111299001912",  // YouTube
        "3201901017640", // Disney+
        "3201601007625", // Hulu
        "3202006020991", // Peacock
        "3201504001965", // Tubi
        "3201606009684", // Spotify
        "3201807016597", // Apple TV
        "3202008021577", // TikTok
        "3201710015016", // SmartThings
        "3201710015037"  // Gallery
    ];

    function getAppById(appId) {
        for (var i = 0; i < VERIFIED_APPS.length; i++) {
            if (VERIFIED_APPS[i].id === appId) return VERIFIED_APPS[i];
        }
        return null;
    }

    function getAllApps() {
        return VERIFIED_APPS.slice();
    }

    function getDefaultOrder() {
        return DEFAULT_ORDER.slice();
    }

    return {
        getAppById: getAppById,
        getAllApps: getAllApps,
        getDefaultOrder: getDefaultOrder
    };
})();
