// Admin dashboard: fills the KPI cards, recent orders and revenue by game
// from the same saved orders that the Orders page shows.
import orders from "../oders/admin-order/js/ordersStorage.js"; // newest first

const GAMES = {
  "mobile legend bang bang": { code: "mlbb", label: "MLBB", logo: "mlbb_logo.jpg", color: "#5b7cff" },
  "magic chess go go": { code: "mcgg", label: "MCGG", logo: "mcgg_logo.png", color: "#9965f4" },
  "pubg mobile": { code: "pubg", label: "PUBG", logo: "pubg_logo.webp", color: "#e69a2e" },
};

const $ = (id) => document.getElementById(id);
let days = 7; // chosen date range

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : text;
  return div.innerHTML;
}

const amount = (order) => Number(String(order.total).replace(/[$,]/g, "")) || 0;
const money = (value) => "$" + value.toFixed(2);
const sum = (list) => list.reduce((total, o) => total + amount(o), 0);

// Text in both languages, so the language button keeps working
function setText(element, en, km) {
  element.dataset.en = en;
  element.dataset.km = km;
  element.textContent = document.documentElement.lang === "km" ? km : en;
}

// When the order was made. Old orders only have the date as text.
function orderTime(order) {
  if (order.createdAt) return order.createdAt;
  const parts = String(order.date).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  // does this browser write the day before the month?
  const dayFirst = new Date(2026, 0, 31).toLocaleDateString().startsWith("31");
  if (parts && dayFirst) return new Date(parts[3], parts[2] - 1, parts[1]).getTime();
  return Date.parse(order.date);
}

// Orders from today and the (days - 1) days before it
function ordersInRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return orders.filter((o) => orderTime(o) >= start.getTime());
}

function showKpis(inRange, completed) {
  const pending = orders.filter((o) => o.status === "pending").length;

  $("kpiRevenue").textContent = money(sum(completed));
  setText($("kpiRevenueNote"),
    completed.length + (completed.length === 1 ? " completed order" : " completed orders"),
    "ការបញ្ជាទិញបានបញ្ចប់ " + completed.length);
  $("kpiOrders").textContent = inRange.length;
  setText($("kpiOrdersNote"), "in the last " + days + " days", "ក្នុងរយៈពេល " + days + " ថ្ងៃចុងក្រោយ");
  $("kpiAverage").textContent = money(completed.length ? sum(completed) / completed.length : 0);
  $("kpiPending").textContent = pending;
}

function showRecentOrders() {
  const body = $("recentOrders");
  const rows = orders.slice(0, 6).map((o) => {
    const done = o.status === "completed";
    const label = done ? "Completed" : "Pending";
    const labelKm = done ? "បានបញ្ចប់" : "កំពុងរង់ចាំ";
    const shown = document.documentElement.lang === "km" ? labelKm : label;
    return `
      <tr class="clickable">
        <td><strong>${esc(o.id)}</strong><small>${esc(o.date)}</small></td>
        <td>${esc(o.customer)}</td>
        <td>${esc(o.package)}</td>
        <td class="num">${esc(o.total)}</td>
        <td><span class="status-badge ${done ? "status-completed" : "status-pending"}"
          ><span data-en="${label}" data-km="${labelKm}">${shown}</span></span></td>
      </tr>`;
  });
  body.innerHTML = rows.join("") ||
    '<tr><td colspan="5" style="text-align:center;padding:32px;opacity:.7">No orders yet.</td></tr>';
}

function showGameRevenue(completed) {
  const games = Object.entries(GAMES).map(([title, game]) => {
    const list = completed.filter((o) => String(o.game).trim().toLowerCase() === title);
    return { ...game, count: list.length, revenue: sum(list) };
  });
  games.sort((a, b) => b.revenue - a.revenue);
  const highest = games[0].revenue || 1;
  const word = document.documentElement.lang === "km" ? "ការបញ្ជាទិញ" : "orders";

  $("gameBars").innerHTML = games.map((g) => `
    <li style="--game: ${g.color}">
      <div class="game-logo game-logo-${g.code}" style="--game: ${g.color}">
        <img alt="${g.label} logo" src="./asset/${g.logo}" />
      </div>
      <div>
        <div class="game-bar-label"><span>${g.label}</span><strong>${money(g.revenue)}</strong></div>
        <div class="game-bar-track"><i style="width: ${(g.revenue / highest) * 100}%"></i></div>
        <small>${g.count} <span data-en="orders" data-km="ការបញ្ជាទិញ">${word}</span></small>
      </div>
    </li>`).join("");

  setText($("gameRange"), "Last " + days + " days", days + " ថ្ងៃចុងក្រោយ");
}

function render() {
  const inRange = ordersInRange();
  const completed = inRange.filter((o) => o.status === "completed");
  showKpis(inRange, completed);
  showRecentOrders();
  showGameRevenue(completed);
}

// "Last 7 days" / "Last 30 days" buttons
const rangeButtons = document.querySelectorAll("[data-days]");
rangeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    days = Number(button.dataset.days);
    rangeButtons.forEach((b) => b.classList.toggle("active", b === button));
    render();
  });
});

render();
