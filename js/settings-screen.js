/**
 * Settings screen UI — accessible from launcher via UP key.
 */
var SettingsScreen = (function() {
    "use strict";

    var panel = null;
    var items = [];

    function init() {
        panel = document.getElementById("settings-panel");
        buildItems();
    }

    function buildItems() {
        if (!panel) return;

        var s = Settings.getAll();
        items = [
            { label: "Rearrange Tiles", action: "rearrange", hint: "ENTER to start moving" },
            { label: "Clock Format", value: s.clock24Hour ? "24-hour" : "12-hour", handler: "toggleClock24" },
            { label: "Clock Seconds", value: s.clockSeconds ? "On" : "Off", handler: "toggleClockSeconds" },
            { label: "Show Clock", value: s.clockEnabled ? "On" : "Off", handler: "toggleClockEnabled" },
            { label: "Favorites Only", value: s.showFavoritesOnly ? "On" : "Off", handler: "toggleFavOnly" },
            { label: "Reset Defaults", action: "reset", hint: "Restores all settings" },
            { label: "Done", action: "back" }
        ];

        renderItems();
    }

    function renderItems() {
        if (!panel) return;

        var html = '<div class="settings-title">Settings</div>';
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var cls = "settings-item" + (i === 0 ? " focused" : "");
            var valHtml = "";
            if (item.value !== undefined) {
                valHtml = '<span class="settings-value">' + item.value + "</span>";
            } else if (item.hint) {
                valHtml = '<span class="settings-hint">' + item.hint + "</span>";
            }

            html += '<div class="' + cls + '" data-index="' + i + '"';
            if (item.handler) html += ' data-handler="' + item.handler + '"';
            if (item.action) html += ' data-action="' + item.action + '"';
            html += '><span class="settings-label">' + item.label + "</span>" + valHtml + "</div>";
        }
        panel.innerHTML = html;

        // Set nav settings items count
        Navigation.setSettingsItems(items);
    }

    function open() {
        if (!panel) return;
        buildItems();
        panel.style.display = "block";
        updateFocus(0);
    }

    function close() {
        if (panel) panel.style.display = "none";
    }

    function updateFocus(index) {
        var els = panel.querySelectorAll(".settings-item");
        for (var i = 0; i < els.length; i++) {
            if (i === index) {
                els[i].classList.add("focused");
            } else {
                els[i].classList.remove("focused");
            }
        }
    }

    // Global handlers for settings adjustments
    window.toggleClock24 = function(delta) {
        Clock.toggle24Hour();
        buildItems();
        updateFocus(Navigation.getSettingsIndex());
    };

    window.toggleClockSeconds = function(delta) {
        Clock.toggleSeconds();
        buildItems();
        updateFocus(Navigation.getSettingsIndex());
    };

    window.toggleClockEnabled = function(delta) {
        Clock.setEnabled(!Clock.isEnabled());
        buildItems();
        updateFocus(Navigation.getSettingsIndex());
    };

    window.toggleFavOnly = function(delta) {
        var cur = Settings.get("showFavoritesOnly");
        Settings.set("showFavoritesOnly", !cur);
        LauncherApp.render();
        buildItems();
        updateFocus(Navigation.getSettingsIndex());
    };

    return {
        init: init,
        open: open,
        close: close,
        updateFocus: updateFocus
    };
})();
