const apiKey = "011c8829dd864c6b8a7160733260204";

const input = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");
const voiceBtn = document.getElementById("voiceBtn");

// 🌤 Emoji
function getEmoji(cond, day) {
  cond = cond.toLowerCase();
  if (cond.includes("sunny") && day) return "☀️";
  if (cond.includes("clear") && !day) return "🌙";
  if (cond.includes("cloud")) return "☁️";
  if (cond.includes("rain")) return "🌧️";
  return "🌍";
}

// 🌈 Season Background
function setBackground(condition, isDay, temp) {
  condition = condition.toLowerCase();
  document.body.className = "";

  if (condition.includes("rain")) {
    document.body.classList.add("monsoon");
  } else if (temp <= 15) {
    document.body.classList.add("winter");
  } else if (temp >= 30) {
    document.body.classList.add("summer");
  } else if (condition.includes("cloud")) {
    document.body.classList.add("autumn");
  } else {
    document.body.classList.add("spring");
  }
}

// 🌡 Weather
async function getWeather(city) {
  const res = await fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}`);
  const data = await res.json();

  if (data.error) {
    alert("City not found ❌");
    return;
  }

  const emoji = getEmoji(data.current.condition.text, data.current.is_day);

  cityName.innerText = emoji + " " + data.location.name;
  temp.innerText = data.current.temp_c + "°C";
  condition.innerText = data.current.condition.text;
  humidity.innerText = data.current.humidity;
  wind.innerText = data.current.wind_kph; // removed km/h

  setBackground(
    data.current.condition.text,
    data.current.is_day,
    data.current.temp_c
  );

  getForecast(city);
  loadMap(data.location.lat, data.location.lon);
}

// 📊 Forecast
async function getForecast(city) {
  const res = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=7`);
  const data = await res.json();

  forecast.innerHTML = "";

  data.forecast.forecastday.forEach(d => {
    forecast.innerHTML += `
      <div class="forecast-day">
        <p>${d.date}</p>
        <img src="https:${d.day.condition.icon}">
        <p>${d.day.avgtemp_c}°C</p>
      </div>`;
  });
}

// 📍 Map
function loadMap(lat, lon) {
  map.innerHTML = `
    <iframe width="100%" height="200"
    src="https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.1},${lat-0.1},${lon+0.1},${lat+0.1}&marker=${lat},${lon}">
    </iframe>`;
}

// 🎤 Voice
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const rec = new SpeechRecognition();

  voiceBtn.onclick = () => {
    rec.start();
    voiceBtn.innerText = "🎙";
  };

  rec.onresult = e => {
    const t = e.results[0][0].transcript;
    input.value = t;
    getWeather(t);
    voiceBtn.innerText = "🎤";
  };
}

// 🔍 Autosuggest
input.addEventListener("input", async () => {
  const q = input.value;

  if (q.length < 2) {
    suggestions.innerHTML = "";
    return;
  }

  const res = await fetch(`https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${q}`);
  const data = await res.json();

  suggestions.innerHTML = "";

  data.forEach(c => {
    const div = document.createElement("div");
    div.innerText = `${c.name}, ${c.country}`;

    div.onclick = () => {
      input.value = c.name;
      suggestions.innerHTML = "";
      getWeather(c.name);
    };

    suggestions.appendChild(div);
  });
});

// 🌍 Default location
navigator.geolocation.getCurrentPosition(
  pos => getWeather(pos.coords.latitude + "," + pos.coords.longitude),
  () => getWeather("Delhi")
);