/**
 * Remote-control navigation module.
 * Registers key events and manages focus across tiles and UI elements.
 */
var Navigation = (function() {
    "use strict";

    var columns = 6;
    var tiles = [];
    var focusedIndex = 0;
    var mode = "launcher";
    var settingsItems = [];
    var settingsIndex = 0;
    var isMovingMode = false;
    var moveFromIndex = -1;

    var keyTimers = {};
    var LONG_PRESS_MS = 600;

    function init(tileElements, cols) {
        tiles = tileElements || [];
        columns = cols || 6;
        focusedIndex = 0;

        document.removeEventListener("keydown", onKeyDown, false);
        document.addEventListener("keydown", onKeyDown, false);

        updateFocus();
    }

    function setMode(newMode) {
        mode = newMode;
        if (mode === "settings") {
            settingsIndex = 0;
        }
    }

    function getMode() {
        return mode;
    }

    function setColumns(cols) {
        columns = cols;
    }

    function setSettingsItems(items) {
        settingsItems = items || [];
        settingsIndex = 0;
    }

    function getSettingsIndex() {
        return settingsIndex;
    }

    function onKeyDown(e) {
        var key = e.keyCode || e.which;

        // Samsung Tizen TV key codes
        // 37=LEFT, 38=UP, 39=RIGHT, 40=DOWN, 13=ENTER, 8=BACK
        // Tizen-specific: 10009=RETURN, 461=BACK (some models)

        if (key === 13 || key === 32) {
            startLongPress("enter", key);
        }

        if (mode === "launcher") {
            handleLauncherKey(key);
        } else if (mode === "settings") {
            handleSettingsKey(key);
        }
    }

    function onKeyUp(e) {
        var key = e.keyCode || e.which;
        if (key === 13 || key === 32) {
            endLongPress("enter");
        }
    }

    function startLongPress(action, key) {
        if (keyTimers[action]) return;
        keyTimers[action] = setTimeout(function() {
            handleLongPress(action);
        }, LONG_PRESS_MS);
    }

    function endLongPress(action) {
        if (keyTimers[action]) {
            clearTimeout(keyTimers[action]);
            delete keyTimers[action];
            return true;
        }
        return false;
    }

    function handleLongPress(action) {
        delete keyTimers[action];
        if (mode === "launcher" && action === "enter") {
            if (tiles[focusedIndex]) {
                var appId = tiles[focusedIndex].getAttribute("data-app-id");
                if (appId) {
                    Settings.toggleFavorite(appId);
                    LauncherApp.render();
                }
            }
        }
    }

    function handleLauncherKey(key) {
        switch (key) {
            case 37: moveLeft(); break;
            case 39: moveRight(); break;
            case 38: moveUp(); break;
            case 40: moveDown(); break;
            case 13:
            case 32:
                if (isMovingMode) {
                    dropTile();
                } else {
                    launchSelected();
                }
                break;
            case 8:
            case 27:
            case 10009:
            case 461:
                // BACK on the launcher screen: exit the module (history.back leaves
                // the TizenBrew webview page; TV remote BACK also works natively)
                if (window.history && window.history.length > 1) {
                    window.history.back();
                }
                break;
        }
    }

    function handleSettingsKey(key) {
        switch (key) {
            case 37:
                if (isMovingMode) moveSelection(-1);
                else adjustSetting(-1);
                break;
            case 39:
                if (isMovingMode) moveSelection(1);
                else adjustSetting(1);
                break;
            case 38: moveSettingsUp(); break;
            case 40: moveSettingsDown(); break;
            case 13:
            case 32:
                if (isMovingMode) dropTile();
                else activateSetting();
                break;
            case 8:
            case 27:
            case 10009:
                exitSettings();
                break;
        }
    }

    function moveLeft() {
        if (isMovingMode) {
            moveSelection(-1);
        } else if (focusedIndex > 0) {
            focusedIndex--;
            updateFocus();
        }
    }

    function moveRight() {
        if (isMovingMode) {
            moveSelection(1);
        } else if (focusedIndex < tiles.length - 1) {
            focusedIndex++;
            updateFocus();
        }
    }

    function moveUp() {
        if (isMovingMode) {
            moveSelection(-columns);
        } else {
            openSettings();
        }
    }

    function moveDown() {
        if (isMovingMode) {
            moveSelection(columns);
        }
    }

    function moveSelection(delta) {
        var newIndex = focusedIndex + delta;
        if (newIndex >= 0 && newIndex < tiles.length) {
            focusedIndex = newIndex;
            updateFocus();
        }
    }

    function launchSelected() {
        if (tiles[focusedIndex]) {
            var appId = tiles[focusedIndex].getAttribute("data-app-id");
            if (appId) {
                LauncherApp.launchApp(appId);
            }
        }
    }

    function startMoving() {
        isMovingMode = true;
        moveFromIndex = focusedIndex;
        if (tiles[focusedIndex]) {
            tiles[focusedIndex].classList.add("moving");
        }
        showMoveHint(true);
    }

    function dropTile() {
        if (isMovingMode && moveFromIndex >= 0 && moveFromIndex !== focusedIndex) {
            Settings.moveTile(moveFromIndex, focusedIndex);
            LauncherApp.render();
        }
        isMovingMode = false;
        moveFromIndex = -1;
        if (tiles[focusedIndex]) {
            tiles[focusedIndex].classList.remove("moving");
        }
        showMoveHint(false);
    }

    function showMoveHint(show) {
        var hint = document.getElementById("move-hint");
        if (hint) {
            hint.style.display = show ? "block" : "none";
        }
    }

    function openSettings() {
        setMode("settings");
        SettingsScreen.open();
    }

    function exitSettings() {
        if (isMovingMode) {
            dropTile();
            return;
        }
        setMode("launcher");
        SettingsScreen.close();
        updateFocus();
    }

    function moveSettingsUp() {
        if (settingsIndex > 0) {
            settingsIndex--;
            SettingsScreen.updateFocus(settingsIndex);
        }
    }

    function moveSettingsDown() {
        if (settingsIndex < settingsItems.length - 1) {
            settingsIndex++;
            SettingsScreen.updateFocus(settingsIndex);
        }
    }

    function adjustSetting(delta) {
        var item = document.querySelectorAll(".settings-item")[settingsIndex];
        if (item) {
            var handler = item.getAttribute("data-handler");
            if (handler && typeof window[handler] === "function") {
                window[handler](delta);
            }
        }
    }

    function activateSetting() {
        var item = document.querySelectorAll(".settings-item")[settingsIndex];
        if (item) {
            var action = item.getAttribute("data-action");
            if (action === "rearrange") {
                setMode("launcher");
                SettingsScreen.close();
                startMoving();
            } else if (action === "reset") {
                Settings.reset();
                LauncherApp.render();
            } else if (action === "back") {
                exitSettings();
            } else {
                var handler = item.getAttribute("data-handler");
                if (handler && typeof window[handler] === "function") {
                    window[handler](1);
                }
            }
        }
    }

    function getFocusedIndex() {
        return focusedIndex;
    }

    function updateFocus() {
        for (var i = 0; i < tiles.length; i++) {
            if (i === focusedIndex) {
                tiles[i].classList.add("focused");
            } else {
                tiles[i].classList.remove("focused");
            }
        }
    }

    function setFocusedIndex(idx) {
        if (idx >= 0 && idx < tiles.length) {
            focusedIndex = idx;
            updateFocus();
        }
    }

    function getTileCount() {
        return tiles.length;
    }

    function isMoving() {
        return isMovingMode;
    }

    return {
        init: init,
        setMode: setMode,
        getMode: getMode,
        setColumns: setColumns,
        setSettingsItems: setSettingsItems,
        onKeyDown: onKeyDown,
        moveLeft: moveLeft,
        moveRight: moveRight,
        moveUp: moveUp,
        moveDown: moveDown,
        startMoving: startMoving,
        dropTile: dropTile,
        openSettings: openSettings,
        exitSettings: exitSettings,
        getFocusedIndex: getFocusedIndex,
        setFocusedIndex: setFocusedIndex,
        getTileCount: getTileCount,
        isMoving: isMoving,
        updateFocus: updateFocus
    };
})();
