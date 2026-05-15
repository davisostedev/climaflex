let weatherInfo = null;

async function searchWeather() {
  const city = document.getElementById("cityInput").value;

  if (!city) {
    alert("Digite uma cidade!");
    return;
  }

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=pt&format=json`
    );

    const geoData = await geoResponse.json();

    if (!geoData.results) {
      document.getElementById("errorMessage").innerText = "Cidade não encontrada!";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`
    );

    const weatherData = await weatherResponse.json();

    const currentTemp = weatherData.current.temperature_2m;
    const minTemp = weatherData.daily.temperature_2m_min[0];
    const maxTemp = weatherData.daily.temperature_2m_max[0];
    const rainChance = weatherData.daily.precipitation_probability_max[0];

    weatherInfo = {
    name,
    country,
    currentTemp,
    minTemp,
    maxTemp,
    rainChance
};

function getSelectedUnit() {
  return document.querySelector('input[name="unit"]:checked').value;
}

function convertTemp(celsius, unit) {
  if (unit === "fahrenheit") {
    return (celsius * 9 / 5) + 32;
  }

  if (unit === "kelvin") {
    return celsius + 273.15;
  }

  return celsius;
}

function getUnitSymbol(unit) {
  if (unit === "fahrenheit") return "°F";
  if (unit === "kelvin") return "K";
  return "°C";
}

function updateWeatherDisplay() {
  if (!weatherInfo) return;

  const unit = getSelectedUnit();
  const symbol = getUnitSymbol(unit);

  document.getElementById("cityName").innerText = `${weatherInfo.name}, ${weatherInfo.country}`;
  document.getElementById("currentTemp").innerText = `${convertTemp(weatherInfo.currentTemp, unit).toFixed(1)} ${symbol}`;
  document.getElementById("minTemp").innerText = `${convertTemp(weatherInfo.minTemp, unit).toFixed(1)} ${symbol}`;
  document.getElementById("maxTemp").innerText = `${convertTemp(weatherInfo.maxTemp, unit).toFixed(1)} ${symbol}`;
  document.getElementById("rainChance").innerText = `${weatherInfo.rainChance}%`;
}

document.querySelectorAll('input[name="unit"]').forEach((radio) => {
  radio.addEventListener("change", updateWeatherDisplay);
});

updateWeatherDisplay();

  } catch (error) {
    console.error("Erro:", error);
    document.getElementById("errorMessage").innerText = "Erro ao buscar dados do clima.";
  }
}