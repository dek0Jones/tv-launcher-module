/**
 * Settings manager — handles all launcher preferences.
 * Persists via Storage module. Provides defaults and reset.
 */
var Settings = (function() {
    "use strict";

    var DEFAULTS = {
        clockEnabled: true,
        clock24Hour: false,
        clockSeconds: false,
        backgroundEnabled: false,
        backgroundColor: "#0a0a0f",
        backgroundImage: "",
        tileColumns: 6,
        showFavoritesOnly: false,
        favorites: [],
        tileOrder: null,
        hiddenApps: []
    };

    var currentSettings = null;

    function load() {
        currentSettings = {};
        for (var key in DEFAULTS) {
            if (DEFAULTS.hasOwnProperty(key)) {
                currentSettings[key] = Storage.getItem(key, DEFAULTS[key]);
            }
        }
        if (!currentSettings.tileOrder || currentSettings.tileOrder.length === 0) {
            currentSettings.tileOrder = AppRegistry.getDefaultOrder();
        }
        return currentSettings;
    }

    function get(key) {
        if (!currentSettings) load();
        return currentSettings[key];
    }

    function set(key, value) {
        if (!currentSettings) load();
        currentSettings[key] = value;
        Storage.setItem(key, value);
    }

    function getAll() {
        if (!currentSettings) load();
        return currentSettings;
    }

    function reset() {
        Storage.clearAll();
        currentSettings = null;
        return load();
    }

    function toggleFavorite(appId) {
        var favs = get("favorites") || [];
        var idx = favs.indexOf(appId);
        if (idx >= 0) {
            favs.splice(idx, 1);
        } else {
            favs.push(appId);
        }
        set("favorites", favs);
        return favs;
    }

    function isFavorite(appId) {
        var favs = get("favorites") || [];
        return favs.indexOf(appId) >= 0;
    }

    function getVisibleTiles() {
        var order = get("tileOrder") || [];
        var hidden = get("hiddenApps") || [];
        var favOnly = get("showFavoritesOnly") || false;
        var favs = get("favorites") || [];
        var tiles = [];
        for (var i = 0; i < order.length; i++) {
            var appId = order[i];
            if (hidden.indexOf(appId) >= 0) continue;
            if (favOnly && favs.indexOf(appId) < 0) continue;
            var app = AppRegistry.getAppById(appId);
            if (app) tiles.push(app);
        }
        return tiles;
    }

    function setTileOrder(order) {
        set("tileOrder", order);
    }

    function moveTile(fromIndex, toIndex) {
        var order = (get("tileOrder") || []).slice();
        if (fromIndex < 0 || fromIndex >= order.length) return order;
        if (toIndex < 0 || toIndex >= order.length) return order;
        var item = order.splice(fromIndex, 1)[0];
        order.splice(toIndex, 0, item);
        setTileOrder(order);
        return order;
    }

    function hideApp(appId) {
        var hidden = (get("hiddenApps") || []).slice();
        if (hidden.indexOf(appId) < 0) hidden.push(appId);
        set("hiddenApps", hidden);
    }

    function unhideAll() {
        set("hiddenApps", []);
    }

    return {
        load: load,
        get: get,
        set: set,
        getAll: getAll,
        reset: reset,
        toggleFavorite: toggleFavorite,
        isFavorite: isFavorite,
        getVisibleTiles: getVisibleTiles,
        setTileOrder: setTileOrder,
        moveTile: moveTile,
        hideApp: hideApp,
        unhideAll: unhideAll
    };
})();
