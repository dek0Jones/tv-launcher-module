/**
 * Background module — manages solid color and optional custom background images.
 */
var Background = (function() {
    "use strict";

    var currentColor = "#0a0a0f";
    var enabled = false;
    var imagePath = "";

    function init() {
        currentColor = Settings.get("backgroundColor") || "#0a0a0f";
        enabled = Settings.get("backgroundEnabled") === true;
        imagePath = Settings.get("backgroundImage") || "";
        apply();
    }

    function apply() {
        var body = document.body;
        var overlay = document.getElementById("bg-overlay");

        if (enabled && imagePath) {
            body.style.backgroundImage = "url(" + imagePath + ")";
            body.style.backgroundSize = "cover";
            body.style.backgroundPosition = "center";
            body.style.backgroundRepeat = "no-repeat";
            if (overlay) overlay.style.background = "rgba(0,0,0,0.7)";
        } else {
            body.style.backgroundImage = "none";
            body.style.backgroundColor = currentColor;
            if (overlay) overlay.style.background = "transparent";
        }
    }

    function setColor(color) {
        currentColor = color;
        Settings.set("backgroundColor", color);
        apply();
    }

    function setEnabled(val) {
        enabled = val;
        Settings.set("backgroundEnabled", val);
        apply();
    }

    function setImage(path) {
        imagePath = path;
        Settings.set("backgroundImage", path);
        apply();
    }

    function isEnabled() {
        return enabled;
    }

    function getColor() {
        return currentColor;
    }

    return {
        init: init,
        apply: apply,
        setColor: setColor,
        setEnabled: setEnabled,
        setImage: setImage,
        isEnabled: isEnabled,
        getColor: getColor
    };
})();
