/**
 * TV Launcher - TizenBrew Module Service
 * Runs in TizenBrew's service sandbox on the TV with full tizen API access.
 * Exposes an HTTP bridge on 127.0.0.1:8090 so the launcher page can launch apps.
 */
"use strict";

var http = require("http");

// Verified app IDs from live app_list() on this TV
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
        tizen.application.launch(appId, function (error) {
            if (error) {
                console.error("launch error for " + appId + ":", JSON.stringify(error));
                callback && callback(false, error.message || String(error));
            } else {
                callback && callback(true, null);
            }
        });
    } catch (e) {
        console.error("launch exception", e);
        callback && callback(false, String(e));
    }
}

var server = http.createServer(function (req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "*");

    // Handle CORS preflight (page is served from a different origin than the bridge)
    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
    }

    if (req.url.indexOf("/launch/") === 0) {
        var key = decodeURIComponent(req.url.slice(8)).toLowerCase();
        // Accept raw app ids (numeric like 111299001912 or org.id) in addition to registry keys
        var appId = (/^[0-9]+$/.test(key) || key.indexOf(".") !== -1) ? key : APP_IDS[key];
        if (!appId) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "unknown app", key: key }));
            return;
        }
        launchApp(appId, function (ok, err) {
            res.statusCode = ok ? 200 : 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: ok, appId: appId, error: err || null }));
        });
        // Safety timeout
        setTimeout(function () {
            if (!res.finished) {
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({ ok: true, appId: appId }));
            }
        }, 3000);
    } else if (req.url === "/apps") {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(APP_IDS));
    } else {
        res.statusCode = 404;
        res.end("not found");
    }
});

server.listen(8090, "127.0.0.1", function () {
    console.log("TV Launcher bridge listening on 127.0.0.1:8090");
});
