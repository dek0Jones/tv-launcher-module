/**
 * TV Launcher - TizenBrew Module Service
 * Runs in TizenBrew's service sandbox on the TV (Node context with tizen API).
 * Exposes app-launch capability to the launcher page via a local HTTP bridge.
 */
"use strict";

var http = require("http");

var APP_IDS = {
    "netflix": "11101200001",
    "primevideo": "3201512006785",
    "youtube": "3201710015001",
    "disneyplus": "3201901017640",
    "hulu": "3201601007625",
    "peacock": "3201807016001",
    "tubi": "3201510000908",
    "spotify": "3201700050816",
    "appletv": "3201802010128",
    "tiktok": "3202103013665",
    "smartthings": "3201805010791",
    "internet": "org.tizen.browser",
    "tvplus": "3201901020781",
    "settings": "org.tizen.settings"
};

function launchApp(appId, callback) {
    try {
        var tbPackageId = tizen.application.getAppInfo().packageId;
        var serviceId = tbPackageId + ".StandaloneService";
        tizen.application.launchAppControl(
            new tizen.ApplicationControl(
                "http://tizen.org/appcontrol/operation/view",
                null, null, null,
                [new tizen.ApplicationControlData("tizen:app_id", [appId])]
            ),
            serviceId,
            function (e) {
                if (e) { console.error("launchAppControl error", e); }
                callback && callback(!e);
            }
        );
        return true;
    } catch (e) {
        console.error("launchApp exception", e);
        callback && callback(false);
        return false;
    }
}

// Simple HTTP bridge on the TV: the launcher page calls this to launch apps.
// Page-side: http://127.0.0.1:8090/launch/<appId>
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
        var ok = launchApp(appId);
        res.statusCode = ok ? 200 : 500;
        res.end(ok ? "launched " + appId : "failed");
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
