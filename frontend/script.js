const btn = document.getElementById("btn");
const btnDefault = document.getElementById("btnDefault");
const themeToggle = document.getElementById("themeToggle");

const output = document.getElementById("output");

const ipv6Span = document.getElementById("ipv6");
const latencySpan = document.getElementById("latency");
const requestsSpan = document.getElementById("clients");
const hostSpan = document.getElementById("host");
const horaSpan = document.getElementById("hora");

const tempSpan = document.getElementById("temperature");
const feelsSpan = document.getElementById("feels_like");
const humSpan = document.getElementById("humidity");
const windSpan = document.getElementById("wind");
const pressureSpan = document.getElementById("pressure");
const visibilitySpan = document.getElementById("visibility");
const condSpan = document.getElementById("description");
const horaClima = document.getElementById("horaClima");

const coordLat = document.getElementById("coord-lat");
const coordLon = document.getElementById("coord-lon");
const cityNameEl = document.getElementById("cityName");
const cityNameDetail = document.getElementById("cityNameDetail");
const countryEl = document.getElementById("country");
const cloudsEl = document.getElementById("clouds");
const pageTitle = document.getElementById("pageTitle");
const subtitle = document.getElementById("subtitle");

const ctx = document.getElementById("latencyChart").getContext("2d");
const latencyData = { labels: [], datasets: [{ label: "Latência (ms)", data: [], borderColor: "#ffbb33", tension: 0.3 }] };
const chart = new Chart(ctx, { type: "line", data: latencyData, options: { responsive: true, plugins: { legend: { display: false } } } });

const DEFAULT_CITY = "Dourados,BR";


function tsToLocalTime(ts, timeZone) {
  if (!ts) return "-";
  return new Date(ts * 1000).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timeZone
  });
}

function degToCompass(num) {
  if (num == null) return "-";
  const val = Math.floor((num / 22.5) + 0.5);
  const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return arr[(val % 16)];
}

function capitalizeFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : "-"; }

function applyTheme(theme) {
  if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("theme", theme);
}

(function initTheme() {
  const stored = localStorage.getItem("theme");
  if (stored) applyTheme(stored);
  else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
})();
themeToggle.onclick = () => {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(current === "dark" ? "light" : "dark");
};

async function getCityName(lat, lon) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=pt`);
    if (!res.ok) throw new Error('Erro reverse geocoding');
    const data = await res.json();
    return data.address?.city || data.address?.town || data.address?.village || data.address?.municipality || "-";
  } catch (e) {
    console.error(e);
    return "-";
  }
}

async function fetchWeather({ lat = null, lon = null } = {}) {
  let url = "/api/weather";
  if (lat !== null && lon !== null) url = `/api/weather?lat=${lat}&lon=${lon}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function updateDashboard(resp) {
  const data = resp.raw_api || {};
  const summary = resp.weather || {};

  const tzOffset = data.timezone || 0;
  const tzHours = tzOffset / 3600;
  const tzString = `Etc/GMT${tzHours > 0 ? '-' + tzHours : '+' + Math.abs(tzHours)}`;

  pageTitle.textContent = "Clima Local";

  tempSpan.textContent = summary.temperature != null ? `${summary.temperature} °C` : "-";
  feelsSpan.textContent = summary.feels_like != null ? `${summary.feels_like} °C` : "-";
  humSpan.textContent = summary.humidity != null ? `${summary.humidity} %` : "-";
  pressureSpan.textContent = data.main?.pressure ?? "-";
  visibilitySpan.textContent = data.visibility != null ? `${data.visibility} m` : "-";
  windSpan.textContent = summary.wind ? `${summary.wind.speed ?? "-"} m/s (${degToCompass(summary.wind.deg)})` : "-";
  condSpan.textContent = summary.condition ?? "-";

  coordLat.textContent = data.coord?.lat ?? "-";
  coordLon.textContent = data.coord?.lon ?? "-";
  countryEl.textContent = data.sys?.country ?? "-";
  cloudsEl.textContent = data.clouds?.all ?? "-";

  ipv6Span.textContent = resp.ipv6Cliente ?? "-";
  latencySpan.textContent = resp.latency ?? "-";
  requestsSpan.textContent = resp.totalRequests ?? "-";
  hostSpan.textContent = resp.hostname ?? "-";
  horaSpan.textContent = resp.horaServidor ?? "-";
  horaClima.textContent = resp.horaServidor || new Date().toLocaleTimeString();

  document.getElementById("sunrise").textContent = tsToLocalTime(data.sys?.sunrise, tzString);
  document.getElementById("sunset").textContent = tsToLocalTime(data.sys?.sunset, tzString);
  document.getElementById("timezone").textContent = `UTC${tzHours >= 0 ? '+' : ''}${tzHours}`;

  const lat = data.coord?.lat;
  const lon = data.coord?.lon;
  let cityReal = "-";

  if (lat != null && lon != null) {
    try {
      const resGeo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=pt`);
      const geo = await resGeo.json();
      cityReal = geo.address?.city || geo.address?.town || geo.address?.village || geo.address?.municipality || "-";
      cityNameEl.textContent = `${cityReal}, ${data.sys?.country ?? "-"}`;
      cityNameDetail.textContent = `${cityReal}, ${data.sys?.country ?? "-"}`;
      pageTitle.textContent = `Clima — ${cityReal}, ${data.sys?.country ?? "-"}`;
    } catch (e) {
      console.error("Erro reverse geocoding:", e);
      cityNameDetail.textContent = "-";
    }
  }

  const translated = {
    "Cidade": cityReal !== "-" ? `${cityReal}, ${data.sys?.country ?? "-"}` : "-",
    "Temperatura (°C)": summary.temperature ?? "-",
    "Sensação (°C)": summary.feels_like ?? "-",
    "Umidade (%)": summary.humidity ?? "-",
    "Vento (m/s)": summary.wind?.speed ?? "-",
    "Direção do vento": summary.wind?.deg ? `${degToCompass(summary.wind.deg)} (${summary.wind.deg}°)` : "-",
    "Pressão (hPa)": data.main?.pressure ?? "-",
    "Visibilidade (m)": data.visibility ?? "-",
    "Nuvens (%)": data.clouds?.all ?? "-",
    "Nascer do sol": data.sys?.sunrise ? tsToLocalTime(data.sys.sunrise, tzString) : "-",
    "Pôr do sol": data.sys?.sunset ? tsToLocalTime(data.sys.sunset, tzString) : "-",
    "Timezone": data.timezone ? `UTC${tzHours >= 0 ? '+' : ''}${tzHours}` : "-"
  };
  output.textContent = "📡 Dados brutos da API:\n" + JSON.stringify(data, null, 2);

  const horaLabel = resp.horaServidor ?? new Date().toLocaleTimeString();
  latencyData.labels.push(horaLabel);
  latencyData.datasets[0].data.push(parseInt(resp.latency || 0));
  if (latencyData.labels.length > 20) {
    latencyData.labels.shift();
    latencyData.datasets[0].data.shift();
  }
  chart.update();
}

async function tryGeolocationAndUpdate() {
  if (!navigator.geolocation) {

    const data = await fetchWeather();
    return updateDashboard(data);
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      try {
        const data = await fetchWeather({ lat, lon });
        updateDashboard(data);
      } catch (e) {
        console.error("Erro ao buscar clima com GPS:", e);
        const fallback = await fetchWeather(); 
        updateDashboard(fallback);
      }
    },
    async (err) => {
      console.warn("Permissão GPS negada ou erro:", err);
      const fallback = await fetchWeather();
      updateDashboard(fallback);
    }
  );
}

btn.onclick = async () => {
  btn.textContent = "🔄 Atualizando...";
  try {
    await tryGeolocationAndUpdate();
  } catch (e) {
    console.error("Erro ao atualizar clima:", e);
  }
  setTimeout(() => (btn.textContent = "🔄 Atualizar Clima"), 700);
};

btnDefault.onclick = async () => {
  btnDefault.textContent = "📍 Usando cidade padrão...";
  try {
    const data = await fetchWeather(); 
    updateDashboard(data);
  } catch (e) {
    console.error("Erro ao usar cidade padrão:", e);
  }
  setTimeout(() => (btnDefault.textContent = "📍 Usar cidade padrão"), 700);
};

window.addEventListener("load", async () => {
  try {
    await tryGeolocationAndUpdate();
  } catch (e) {
    console.error("Erro ao inicializar dashboard:", e);
  }
});
