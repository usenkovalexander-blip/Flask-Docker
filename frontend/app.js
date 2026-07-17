const API_BASE = "/api";

const healthDot = document.getElementById("health-dot");
const healthText = document.getElementById("health-text");
const infoMessage = document.getElementById("info-message");
const infoHostname = document.getElementById("info-hostname");
const infoPython = document.getElementById("info-python");
const infoTime = document.getElementById("info-time");
const infoJson = document.getElementById("info-json");
const calcForm = document.getElementById("calc-form");
const calcResult = document.getElementById("calc-result");
const logList = document.getElementById("log-list");
const refreshInfoBtn = document.getElementById("refresh-info");

function addLog(message, ok = true) {
  const item = document.createElement("li");
  item.className = ok ? "log-ok" : "log-error";
  item.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  logList.prepend(item);
}

async function apiRequest(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

function setHealth(ok, text) {
  healthDot.className = `status-dot ${ok ? "ok" : "error"}`;
  healthText.textContent = text;
}

async function loadHealth() {
  try {
    const data = await apiRequest("/health");
    setHealth(true, data.status === "ok" ? "Работает" : "Неизвестно");
    addLog("GET /health → ok");
  } catch (error) {
    setHealth(false, "Недоступен");
    addLog(`GET /health → ${error.message}`, false);
  }
}

async function loadInfo() {
  try {
    const data = await apiRequest("/");
    infoMessage.textContent = data.message || "—";
    infoHostname.textContent = data.hostname || "—";
    infoPython.textContent = data.python_version || "—";
    infoTime.textContent = data.timestamp_utc || "—";
    infoJson.textContent = JSON.stringify(data, null, 2);
    addLog("GET / → данные контейнера получены");
  } catch (error) {
    infoJson.textContent = error.message;
    addLog(`GET / → ${error.message}`, false);
  }
}

calcForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const operation = document.getElementById("operation").value;
  const a = document.getElementById("number-a").value;
  const b = document.getElementById("number-b").value;
  const path = `/${operation}/${a}/${b}`;

  try {
    const data = await apiRequest(path);
    calcResult.textContent = JSON.stringify(data, null, 2);
    addLog(`GET ${path} → result=${data.result}`);
  } catch (error) {
    calcResult.textContent = error.message;
    addLog(`GET ${path} → ${error.message}`, false);
  }
});

refreshInfoBtn.addEventListener("click", async () => {
  await loadHealth();
  await loadInfo();
});

loadHealth();
loadInfo();
