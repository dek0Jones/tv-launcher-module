/**
 * TV Launcher - TizenBrew Module Service (v2)
 * Runs in TizenBrew's service sandbox on the TV.
 * v2 fix: app launches use tizen.application.launch() with the app id directly
 * (the launchAppControl approach from TizenTube only re-launches TizenBrew modules).
 * Also serves /apps so the page can verify the bridge is alive.
 */
"use strict";

var http = require("http");

// Verified app ids from live app_list() on this TV (2026-12-22)
var APP_IDS = {
    "netflix": "11101200001",
    "primevideo": "3201512006785",
    "youtube": "111299001912",
    "internet": "org.tizen.browser",
    "smartthings": "3201710015016",
    "gallery": "3201710015037",
    "tubi": "3201504001965",
    "disneyplus": "3201901017640",
    "peacock": "3202006020991",
    "spotify": "3201606009684",
    "appletv": "3201807016597",
    "hulu": "3201601007625",
    "tiktok": "3202008021577",
    "gamebreaks": "3202404035028",
    "universalguide": "3201710015067",
    "emanual": "20182100009"
};

function launchApp(appId, callback) {
    try {
        // Direct application launch - the standard Tizen webapp API
        tizen.application.launch(appId, function (error) {
            if (error) {
                console.error("launch error for " + appId + ":", error);
                callback && callback(false, String(error && error.message || error));
            } else {
                callback && callback(true, null);
            }
        });
        return true;
    } catch (e) {
        console.error("launch exception", e);
        callback && callback(false, String(e));
        return false;
    }
}

var server = http.createServer(function (req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.url.indexOf("/launch/") === 0) {
        var key = decodeURIComponent(req.url.slice(8)).toLowerCase();
        var appId = APP_IDS[key];
        if (!appId) {
            res.statusCode = 404;
            res.end("unknown app: " + key);
            return;
        }
        launchApp(appId, function (ok, err) {
            res.statusCode = ok ? 200 : 500;
            res.end(ok ? "launched " + appId : "failed: " + err);
        });
        // Give the callback a moment to respond; if launch is async-slow just ack
        setTimeout(function () {
            if (!res.finished) { res.statusCode = 200; res.end("launched " + appId); }
        }, 2000);
    } else if (req.url === "/apps") {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(APP_IDS));
    } else {
        res.statusCode = 404;
        res.end("not found");
    }
});

server.listen(8090, "127.0.0.1", function () {
    console.log("TV Launcher bridge v2 listening on 127.0.0.1:8090");
});
