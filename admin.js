const responsesKey = "gasVistaSurveyResponses";
const feedbackList = document.querySelector("#feedbackList");
const responsesTable = document.querySelector("#responsesTable");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const filterButtons = document.querySelectorAll(".filter-button");

let responses = loadResponses();
let activeFilter = "all";

const sampleResponses = [
  {
    submittedAt: "2026-07-09T09:05:00.000Z",
    location: "Bosso",
    category: "Household user",
    usesGas: "Yes",
    buyIntent: "I might buy it",
    fairPrice: "NGN 30,000-NGN 35,000",
    buyChannel: "Gas refill station",
    recommend: "Yes",
    contactPermission: "Yes",
    concern: "My biggest concern is whether it will measure accurately on different cylinder sizes.",
    advice: "Show people a live demonstration at gas refill stations before selling."
  },
  {
    submittedAt: "2026-07-09T11:30:00.000Z",
    location: "Tunga",
    category: "Food vendor/restaurant owner",
    usesGas: "Yes",
    buyIntent: "Yes, I would buy it",
    fairPrice: "NGN 35,000-NGN 40,000",
    buyChannel: "Through an agent/marketer",
    recommend: "Maybe",
    contactPermission: "No",
    concern: "Price and durability are important because the kitchen is busy.",
    advice: "Give business users warranty and quick support."
  }
];

function loadResponses() {
  try {
    return JSON.parse(localStorage.getItem(responsesKey)) || [];
  } catch {
    return [];
  }
}

function saveResponses(nextResponses) {
  localStorage.setItem(responsesKey, JSON.stringify(nextResponses));
}

function countBy(items, key) {
  return items.reduce((totals, item) => {
    const value = item[key] || "-";
    totals[value] = (totals[value] || 0) + 1;
    return totals;
  }, {});
}

function topValue(items, key) {
  const totals = countBy(items, key);
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] || "-";
}

function isBusinessUser(response) {
  return [
    "Food vendor/restaurant owner",
    "Caterer",
    "Gas refill seller",
    "Hotel/guest house operator",
    "School/boarding house kitchen"
  ].includes(response.category);
}

function updateMetrics() {
  const interested = responses.filter((response) =>
    ["Yes, I would buy it", "I might buy it"].includes(response.buyIntent)
  ).length;
  const whatsapp = responses.filter((response) => response.contactPermission === "Yes").length;

  document.querySelector("#totalResponses").textContent = responses.length;
  document.querySelector("#interestedBuyers").textContent = interested;
  document.querySelector("#topPrice").textContent = topValue(responses, "fairPrice");
  document.querySelector("#whatsappUpdates").textContent = whatsapp;
}

function responseMatchesSearch(response) {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return true;

  return Object.values(response)
    .flat()
    .join(" ")
    .toLowerCase()
    .includes(query);
}

function responseMatchesFeedbackFilter(response) {
  if (activeFilter === "concerns") return Boolean(response.concern);
  if (activeFilter === "advice") return Boolean(response.advice);
  if (activeFilter === "business") return isBusinessUser(response);
  if (activeFilter === "household") return response.category === "Household user";
  return true;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function renderFeedback() {
  const filtered = responses
    .filter(responseMatchesSearch)
    .filter(responseMatchesFeedbackFilter)
    .filter((response) => response.concern || response.advice);

  feedbackList.innerHTML = filtered.length
    ? filtered.map((response) => `
      <article class="feedback-card">
        <div class="feedback-meta">
          <span>${escapeHtml(response.location || "No location")}</span>
          <span>${escapeHtml(response.category || "No category")}</span>
          <span>${formatDate(response.submittedAt)}</span>
        </div>
        <h3>Concern</h3>
        <p>${escapeHtml(response.concern || "No concern shared.")}</p>
        <h3>Launch advice</h3>
        <p>${escapeHtml(response.advice || "No advice shared.")}</p>
      </article>
    `).join("")
    : `<p class="helper">No feedback matches this view yet.</p>`;
}

function renderTable() {
  const filtered = responses.filter(responseMatchesSearch);

  responsesTable.innerHTML = filtered.length
    ? filtered.map((response) => `
      <tr>
        <td>${formatDate(response.submittedAt)}</td>
        <td>${escapeHtml(response.location || "-")}</td>
        <td>${escapeHtml(response.category || "-")}</td>
        <td>${escapeHtml(response.buyIntent || "-")}</td>
        <td>${escapeHtml(response.fairPrice || "-")}</td>
        <td>${escapeHtml(response.buyChannel || "-")}</td>
        <td>${escapeHtml(response.recommend || "-")}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="7">No responses match your search.</td></tr>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function csvValue(value) {
  const normalized = Array.isArray(value) ? value.join("; ") : value ?? "";
  return `"${String(normalized).replaceAll('"', '""')}"`;
}

function toCsv(items, columns) {
  const header = columns.map((column) => csvValue(column.label)).join(",");
  const rows = items.map((item) => columns.map((column) => csvValue(item[column.key])).join(","));
  return [header, ...rows].join("\n");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function render() {
  updateMetrics();
  renderFeedback();
  renderTable();
  emptyState.hidden = responses.length > 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderFeedback();
  });
});

searchInput.addEventListener("input", render);

document.querySelector("#downloadAllCsv").addEventListener("click", () => {
  downloadFile("gas-vista-responses.csv", toCsv(responses, [
    { key: "submittedAt", label: "Submitted At" },
    { key: "location", label: "Location" },
    { key: "category", label: "Category" },
    { key: "usesGas", label: "Uses Gas" },
    { key: "buyIntent", label: "Buy Intent" },
    { key: "fairPrice", label: "Fair Price" },
    { key: "buyChannel", label: "Buy Channel" },
    { key: "recommend", label: "Recommend" },
    { key: "concern", label: "Concern" },
    { key: "advice", label: "Advice" }
  ]), "text/csv");
});

document.querySelector("#downloadFeedbackCsv").addEventListener("click", () => {
  downloadFile("gas-vista-feedback.csv", toCsv(responses, [
    { key: "submittedAt", label: "Submitted At" },
    { key: "location", label: "Location" },
    { key: "category", label: "Category" },
    { key: "concern", label: "Concern" },
    { key: "advice", label: "Advice" }
  ]), "text/csv");
});

document.querySelector("#downloadPricingCsv").addEventListener("click", () => {
  downloadFile("gas-vista-pricing.csv", toCsv(responses, [
    { key: "submittedAt", label: "Submitted At" },
    { key: "location", label: "Location" },
    { key: "category", label: "Category" },
    { key: "price45500", label: "At NGN 45,500" },
    { key: "price40000", label: "At NGN 40,000" },
    { key: "price35000", label: "At NGN 35,000" },
    { key: "fairPrice", label: "Fair Price" },
    { key: "paymentOption", label: "Payment Option" }
  ]), "text/csv");
});

document.querySelector("#downloadJson").addEventListener("click", () => {
  downloadFile("gas-vista-responses.json", JSON.stringify(responses, null, 2), "application/json");
});

document.querySelector("#loadSample").addEventListener("click", () => {
  responses = sampleResponses;
  saveResponses(responses);
  render();
});

render();
