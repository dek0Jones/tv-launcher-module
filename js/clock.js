/**
 * Clock module — live digital clock display.
 * Supports 12/24 hour format and optional seconds.
 */
var Clock = (function() {
    "use strict";

    var timerId = null;
    var enabled = true;
    var use24Hour = false;
    var showSeconds = false;
    var element = null;

    function init(el) {
        element = el;
        enabled = Settings.get("clockEnabled") !== false;
        use24Hour = Settings.get("clock24Hour") === true;
        showSeconds = Settings.get("clockSeconds") === true;
        start();
    }

    function start() {
        stop();
        if (!enabled) {
            if (element) element.style.display = "none";
            return;
        }
        if (element) element.style.display = "block";
        update();
        timerId = setInterval(update, 1000);
    }

    function stop() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }

    function update() {
        if (!element) return;
        var now = new Date();
        var hours = now.getHours();
        var minutes = now.getMinutes();
        var seconds = now.getSeconds();
        var timeStr = "";

        if (use24Hour) {
            timeStr = pad(hours) + ":" + pad(minutes);
            if (showSeconds) timeStr += ":" + pad(seconds);
        } else {
            var ampm = hours >= 12 ? "PM" : "AM";
            var h12 = hours % 12;
            if (h12 === 0) h12 = 12;
            timeStr = pad(h12) + ":" + pad(minutes);
            if (showSeconds) timeStr += ":" + pad(seconds);
            timeStr += " " + ampm;
        }

        var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        var dateStr = days[now.getDay()] + ", " + months[now.getMonth()] + " " + now.getDate();

        element.innerHTML = '<span class="clock-time">' + timeStr + '</span><span class="clock-date">' + dateStr + '</span>';
    }

    function pad(n) {
        return n < 10 ? "0" + n : String(n);
    }

    function setEnabled(val) {
        enabled = val;
        Settings.set("clockEnabled", val);
        start();
    }

    function toggle24Hour() {
        use24Hour = !use24Hour;
        Settings.set("clock24Hour", use24Hour);
        update();
    }

    function toggleSeconds() {
        showSeconds = !showSeconds;
        Settings.set("clockSeconds", showSeconds);
        update();
    }

    function isEnabled() {
        return enabled;
    }

    function is24Hour() {
        return use24Hour;
    }

    return {
        init: init,
        start: start,
        stop: stop,
        update: update,
        setEnabled: setEnabled,
        toggle24Hour: toggle24Hour,
        toggleSeconds: toggleSeconds,
        isEnabled: isEnabled,
        is24Hour: is24Hour
    };
})();
