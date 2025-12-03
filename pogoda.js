const apiKey = "34bf3e748c8f2083ff94ca18df3c020a";

document.addEventListener("DOMContentLoaded", function () {
    const locationInput = document.getElementById("locationInput");
    const searchButton = document.getElementById("searchButton");

    const locationEl = document.getElementById("location");
    const temperatureEl = document.getElementById("temperature");
    const descriptionEl = document.getElementById("description");
    const forecastEl = document.getElementById("forecast");

    searchButton.addEventListener("click", function () {
        const city = locationInput.value.trim();
        if (!city) {
            alert("Podaj miasto.");
            return;
        }

        // aktualna sytuacja - XMLHttpRequest
        const currentUrl =
            "https://api.openweathermap.org/data/2.5/weather?q=" +
            encodeURIComponent(city) +
            "&appid=" + apiKey +
            "&units=metric&lang=en";

        const xhr = new XMLHttpRequest();
        xhr.open("GET", currentUrl, true);

        xhr.addEventListener("load", function () {
            if (xhr.status === 200) {

                console.log(xhr.responseText);
                const data = JSON.parse(xhr.responseText);

                locationEl.textContent = data.name + ", " + data.sys.country;
                temperatureEl.textContent = "Temperatura: " + data.main.temp + " °C";
                descriptionEl.textContent = "Opis: " + data.weather[0].description;
            } else {
                locationEl.textContent = "Blad pobierania, sprawdz czy nazwa miasta jest prawidlowa: (" + xhr.status + ")";
                temperatureEl.textContent = "";
                descriptionEl.textContent = "";
            }
        });

        xhr.addEventListener("error", function () {
            locationEl.textContent = "Blad polaczenia (XMLHttpRequest).";
            temperatureEl.textContent = "";
            descriptionEl.textContent = "";
        });

        xhr.send(null);

        // fetch API
        const forecastUrl =
            "https://api.openweathermap.org/data/2.5/forecast?q=" +
            encodeURIComponent(city) +
            "&appid=" + apiKey +
            "&units=metric&lang=en";

        fetch(forecastUrl)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Blad pobierania, sprawdz czy nazwa miasta jest prawidlowa: " + response.status);
                }
                return response.json();
            })
            .then(function (data) {

                console.log("", data);
                forecastEl.innerHTML = "";

                if (!data.list || data.list.length === 0) {
                    forecastEl.textContent = "Brak danych prognozy.";
                    return;
                }

                const title = document.createElement("h3");
                title.textContent = "Prognoza pogody:";
                forecastEl.appendChild(title);

                const ul = document.createElement("ul");


                for (let i = 0; i < 5 && i < data.list.length; i++) {
                    const item = data.list[i];
                    const li = document.createElement("li");

                    li.textContent =
                        item.dt_txt + " — " +
                        item.main.temp + " °C, " +
                        item.weather[0].description;

                    ul.appendChild(li);
                }

                forecastEl.appendChild(ul);
            })
            .catch(function (error) {
                forecastEl.textContent = error.message;
            });
    });
});
