var map = null;
var userPosition = null;
var userMarker = null;
var notificationPermission = "default";
var mapInitialized = false;
var staticMapCaptured = false;

var GRID_SIZE = 4;
var CANVAS_SIZE = 512;
var TILE_SIZE = CANVAS_SIZE / GRID_SIZE;

document.addEventListener("DOMContentLoaded", function () {

    var btnGeo = document.getElementById("btn-geolocation");
    var btnNotif = document.getElementById("btn-notifications");
    var btnMyLoc = document.getElementById("btn-my-location");
    var btnDownload = document.getElementById("btn-download-map");

    btnGeo.addEventListener("click", requestGeolocation);
    btnNotif.addEventListener("click", requestNotifications);
    btnMyLoc.addEventListener("click", showMyLocationOnMap);
    btnDownload.addEventListener("click", handleDownloadMap);

    setupPuzzleBoard();
});

function requestGeolocation() {
    if (!navigator.geolocation) {
        alert("Geolokalizacja nie jest wspierana.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (pos) {
            userPosition = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude
            };

            document.getElementById("coords").textContent =
                "Wspolrzedne geograficzne: " +
                userPosition.lat.toFixed(6) + ", " + userPosition.lng.toFixed(6);

        },
        function () {
            alert("Nie udalo sie pobrac lokalizacji.");
        }
    );
}


function requestNotifications() {
    Notification.requestPermission().then(function (permission) {
        notificationPermission = permission;
    });
}

function initMapIfNeeded() {
    if (mapInitialized) return;
    if (!userPosition) {
        alert("Najpierw pobierz lokalizacje.");
        return;
    }

    mapInitialized = true;

    document.getElementById("map").style.display = "block";

    map = L.map("map").setView([userPosition.lat, userPosition.lng], 15);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19
    }).addTo(map);

    userMarker = L.marker([userPosition.lat, userPosition.lng]).addTo(map);
}


function showMyLocationOnMap() {
    if (!mapInitialized) {
        alert("Pobrano wsporzedne geograficzne.");
        return;
    }

    if (!userPosition) {
        alert("Najpierw pobierz lokalizacje.");
        return;
    }

    map.setView([userPosition.lat, userPosition.lng], 16);
    userMarker.setLatLng([userPosition.lat, userPosition.lng]);
}

function handleDownloadMap() {
    if (!userPosition) {
        alert("Najpierw pobierz lokalizacje.");
        return;
    }

    initMapIfNeeded();

    leafletImage(map, function (err, mapCanvas) {
        if (err) {
            alert("Nie mozna pobrac mapy.");
            return;
        }

        var outCanvas = document.getElementById("hidden-canvas");
        var ctx = outCanvas.getContext("2d");

        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.drawImage(mapCanvas, 0, 0, CANVAS_SIZE, CANVAS_SIZE);

        staticMapCaptured = true;

        generatePuzzlePieces(outCanvas);


    });
}

// puzzle

function setupPuzzleBoard() {
    var board = document.getElementById("puzzle-board");
    board.innerHTML = "";

    for (var i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        var cell = document.createElement("div");
        cell.className = "puzzle-cell";
        cell.dataset.index = i.toString();

        cell.addEventListener("dragover", onCellDragOver);
        cell.addEventListener("dragleave", onCellDragLeave);
        cell.addEventListener("drop", onCellDrop);

        board.appendChild(cell);
    }
}

function generatePuzzlePieces(canvas) {
    var pieces = document.getElementById("puzzle-pieces");
    pieces.innerHTML = "";

    var indices = [];
    for (var i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        indices.push(i);
    }

    shuffle(indices);

    var fullImage = canvas.toDataURL("image/png");

    indices.forEach(function (idx) {
        var row = Math.floor(idx / GRID_SIZE);
        var col = idx % GRID_SIZE;

        var piece = document.createElement("div");
        piece.className = "puzzle-piece";
        piece.draggable = true;
        piece.dataset.index = idx;
        piece.id = "piece-" + idx;

        piece.style.backgroundImage = "url(" + fullImage + ")";
        piece.style.backgroundSize = CANVAS_SIZE + "px " + CANVAS_SIZE + "px";
        piece.style.backgroundPosition =
            -(col * TILE_SIZE) + "px " +
            -(row * TILE_SIZE) + "px";

        piece.addEventListener("dragstart", onPieceDragStart);
        piece.addEventListener("dragend", onPieceDragEnd);

        pieces.appendChild(piece);
    });
}

function onPieceDragStart(e) {
    e.target.classList.add("dragging");
    e.dataTransfer.setData("text/plain", e.target.id);
}

function onPieceDragEnd(e) {
    e.target.classList.remove("dragging");
}

function onCellDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add("over");
}

function onCellDragLeave(e) {
    e.currentTarget.classList.remove("over");
}

function onCellDrop(e) {
    e.preventDefault();
    var cell = e.currentTarget;
    cell.classList.remove("over");

    var id = e.dataTransfer.getData("text/plain");
    var piece = document.getElementById(id);

    if (cell.firstElementChild) {
        document.getElementById("puzzle-pieces").appendChild(cell.firstElementChild);
    }

    cell.appendChild(piece);

    var correct = parseInt(cell.dataset.index) === parseInt(piece.dataset.index);

    if (correct) cell.classList.add("correct");
    else cell.classList.remove("correct");

    checkComplete();
}

function checkComplete() {

    var cells = document.querySelectorAll(".puzzle-cell");

    for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        var piece = cell.firstElementChild;

        if (!piece) return;

        if (cell.dataset.index !== piece.dataset.index) return;
    }

    document.getElementById("status").textContent = "Ulozyles puzzle. GRatulacje!";

    if (Notification.permission === "granted") {
        new Notification("Ulozyles puzzle. GRatulacje!");
    }
}


function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i];
        arr[i] = arr[j];
        arr[j] = t;
    }
}

