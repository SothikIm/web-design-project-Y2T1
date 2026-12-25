import { getGames } from "./storage.js";
import { recordLogin } from "./usersStorage.js";

const params = new URLSearchParams(window.location.search);
const gameId = Number(params.get("id"));
const game = getGames().find(g => g.id === gameId );
// Do not modify any lines above this

// STEP 1: Settings and helpers
const sectionTitles = { 1: "MLBB Diamonds", 2: "Magic Chess Tokens", 3: "PUBG UC" };
const passTitles = { 1: "Weekly & Twilight Pass", 2: "Weekly Pass", 3: "Prime" };

let verifiedPlayer = "";     // set after Check ID
let selectedPackage = null;  // { label, price }
let lastOrderId = "";        // the order shown in the receipt

const $ = (id) => document.getElementById(id);

// These skip elements that are not in the HTML, so the script does not crash
const setText = (id, text) => { if ($(id)) $(id).textContent = text; };
const on = (id, event, fn) => { if ($(id)) $(id).addEventListener(event, fn); };
const hide = (id, value = true) => { if ($(id)) $(id).hidden = value; };

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// STEP 2: Saved data (user and orders)
function load(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved === null ? fallback : JSON.parse(saved);
}

const getUser = () => load("user", null);
const getAllOrders = () => load("orders", []);
const saveAllOrders = (orders) => localStorage.setItem("orders", JSON.stringify(orders));

function getMyOrders() {
  const user = getUser();
  if (user === null) return [];
  return getAllOrders().filter(o => o.email === user.email && o.game === game.title);
}

// Guest orders are saved too, so the admin sees every order
function saveOrder(order) {
  const user = getUser();
  const orders = getAllOrders();
  orders.push({
    ...order,
    name: user ? user.name : "Guest",
    email: user ? user.email : "guest",
    status: "Pending"
  });
  saveAllOrders(orders);
}

function completeOrder(id) {
  const orders = getAllOrders();
  const order = orders.find(o => o.id === id);
  if (!order) return;
  order.status = "Completed";
  saveAllOrders(orders);
}

// STEP 3: Show the game info
function showGameInfo() {
  document.title = game.title + " Top-Up";
  document.body.style.setProperty("--game-color", game.gameColor);
  setText("gameTitle", game.title);
  setText("summaryTitle", game.title);
  setText("gameShortTitle", game.shortTitle);
  setText("summaryShort", game.shortTitle);
  setText("gameCurrency", game.currency + " top-up");

  for (const id of ["gameLogo", "summaryLogo"]) {
    if (!$(id)) continue;
    $(id).src = game.gameLogo;
    $(id).alt = game.title;
  }

  setText("all-title", sectionTitles[game.id]);
  setText("pass-title", passTitles[game.id]);

  if (!game.needServerId) {
    hide("server-id");
    if ($("playerForm")) $("playerForm").classList.add("no-server");
  }
}

// STEP 4: Show the package cards
function getPackages() {
  let list;
  if (typeof game.allPackages === "function") {
    list = game.allPackages();
  } else {
    const { currency = {}, ...passes } = game.gamePackages;
    list = [...Object.values(currency), ...Object.values(passes)];
  }
  return list.filter(p => p.onSale !== false);
}

function packageLabel(p) {
  if (p.packagesType !== "currency") return p.code;
  const bonus = p.bonus ? ` (+${p.bonus} bonus)` : "";
  return `${Number(p.amount).toLocaleString()} ${game.currency}${bonus}`;
}

function cardHTML(p, isPopular) {
  const label = esc(packageLabel(p));
  const icon = p.img ? `<img src="${esc(p.img)}" alt="" width="24" height="24">` : "◆";
  return `
    <label class="package-card">
      <input type="checkbox" name="${isPopular ? "package-popular" : "package"}" value="${label}" data-price="${p.price}" />
      ${isPopular ? '<span class="popular-tag">POPULAR</span>' : ""}
      <span class="token-icon">${icon}</span>
      <span class="package-info"><strong>${label}</strong></span>
      <b>$${Number(p.price).toFixed(2)}</b>
      <i></i>
    </label>`;
}

function showCards(containerId, list, isPopular = false) {
  if (!$(containerId)) return;
  const gridClass = isPopular ? "package-grid popular-grid" : "package-grid";
  const cards = list.map(p => cardHTML(p, isPopular)).join("");
  $(containerId).innerHTML = `<div class="${gridClass}">${cards}</div>`;
}

function showPackages() {
  const all = getPackages();
  const popular = all.filter(p => p.popular);
  // Without a pass section, show passes with the other packages
  const hasPassSection = $("passContainer") !== null;
  const main = hasPassSection ? all.filter(p => p.packagesType === "currency") : all;
  const passes = all.filter(p => p.packagesType !== "currency");

  showCards("popularContainer", popular, true);
  showCards("packageContainer", main);
  showCards("passContainer", passes);

  hide("popularSection", popular.length === 0);
  hide("passSection", passes.length === 0);
}

// STEP 5: Order summary and package selection
const totalElement = () => document.querySelector(".summary-total strong");

function updateSummary() {
  setText("packageValue", selectedPackage ? selectedPackage.label : "No package selected yet");

  if (totalElement()) {
    totalElement().textContent = "$" + (selectedPackage ? selectedPackage.price.toFixed(2) : "0.00");
  }

  const button = document.querySelector(".payment-button");
  if (button) button.disabled = !(selectedPackage && verifiedPlayer);
}

function selectPackage(e) {
  if (!e.target.dataset.price) return;   // package cards only

  // Tick or untick the same package in both lists
  document.querySelectorAll("input[data-price]").forEach(r => {
    if (r.value === e.target.value) r.checked = e.target.checked;
  });

  // A Map counts each package once
  const picked = new Map();
  document.querySelectorAll("input[data-price]:checked").forEach(r => {
    picked.set(r.value, Number(r.dataset.price));
  });

  selectedPackage = picked.size === 0 ? null : {
    label: [...picked.keys()].join(" + "),
    price: [...picked.values()].reduce((sum, price) => sum + price, 0)
  };
  updateSummary();
}

// STEP 6: Check ID
function resetPlayer() {
  verifiedPlayer = "";
  setText("checkMessage", "");
  if ($("checkMessage")) $("checkMessage").className = "";
  setText("playerValue", "Verify your player ID to see it here");
}

function checkPlayerId(e) {
  e.preventDefault();
  const playerId = $("user-id-input").value.trim();
  const server = game.needServerId ? $("server-id-input").value.trim() : "";

  if (playerId === "" || (game.needServerId && server === "")) {
    resetPlayer();
    setText("checkMessage", "Please fill in all the IDs.");
  } else {
    verifiedPlayer = game.needServerId ? `${playerId} (${server})` : playerId;
    setText("checkMessage", "✓ Verified: " + verifiedPlayer);
    if ($("checkMessage")) $("checkMessage").className = "ok";
    setText("playerValue", verifiedPlayer);
  }
  updateSummary();
}

// STEP 7: Submit order and show receipt
function submitOrder() {
  if (!selectedPackage || !verifiedPlayer) return;

  const radio = document.querySelector('input[name="payment"]:checked');
  const order = {
    id: "#TS" + Math.floor(100000 + Math.random() * 900000),
    game: game.title,
    player: verifiedPlayer,
    pkg: selectedPackage.label,
    payment: radio.parentElement.querySelector("b").textContent,
    total: "$" + selectedPackage.price.toFixed(2),
    date: new Date().toLocaleString()
  };

  lastOrderId = order.id;
  saveOrder(order);
  showReceipt(order);
}

function showReceipt(o) {
  setText("rcId", o.id);
  setText("rcDate", o.date);
  setText("rcGame", o.game);
  setText("rcPlayer", o.player);
  setText("rcPkg", o.pkg);
  setText("rcPay", o.payment);
  setText("rcTotal", o.total);
  setText("rcNote", getUser() === null ? "Log in to see this order in My orders." : "");
  hide("receiptModal", false);
}

// Done = paid, so the order becomes Completed
function finishOrder() {
  completeOrder(lastOrderId);
  hide("receiptModal");
  document.querySelectorAll("input[data-price]").forEach(r => { r.checked = false; });
  selectedPackage = null;
  resetPlayer();
  updateSummary();
}

// STEP 8: Login and logout
function setupLogin() {
  const user = getUser();

  if (user !== null) {
    if ($("loginBtn")) $("loginBtn").style.display = "none";
    if ($("userBox")) $("userBox").style.display = "flex";
    setText("userName", user.name);
    setText("userNameMenu", user.name);
    setText("userEmail", user.email);
    setText("userAvatar", user.name.charAt(0).toUpperCase());
  }

  on("loginBtn", "click", () => hide("loginModal", false));
  on("continueGuestBtn", "click", () => hide("loginModal"));
  on("closeLoginIcon", "click", () => hide("loginModal"));

  on("loginForm", "submit", (e) => {
    e.preventDefault();
    const email = $("loginEmail").value.trim();
    const name = email.split("@")[0];
    localStorage.setItem("user", JSON.stringify({ name, email }));
    recordLogin(name, email);   // add to the admin Users list
    location.reload();
  });

  on("logoutBtn", "click", () => {
    localStorage.removeItem("user");
    location.reload();
  });

  on("userChip", "click", () => hide("userDropdown", !$("userDropdown").hidden));

  document.addEventListener("click", (e) => {
    if ($("userBox") && !$("userBox").contains(e.target)) hide("userDropdown");
  });
}

// STEP 9: My orders
function orderHTML(o) {
  return `
    <div class="order-receipt">
      <div><span>Game</span><b>${esc(o.game)}</b></div>
      <div><span>Order</span><b>${esc(o.id)}</b></div>
      <div><span>Package</span><b>${esc(o.pkg)}</b></div>
      <div><span>Player</span><b>${esc(o.player)}</b></div>
      <div><span>Payment</span><b>${esc(o.payment)}</b></div>
      <div><span>Status</span><b>${esc(o.status || "Pending")}</b></div>
      <div><span>Date</span><b>${esc(o.date)}</b></div>
      <div class="receipt-total"><span>Total</span><b>${esc(o.total)}</b></div>
    </div>`;
}

function showMyOrders() {
  hide("userDropdown");
  const orders = getMyOrders().reverse();   // newest first
  if ($("ordersList")) {
    $("ordersList").innerHTML = orders.length === 0
      ? "<p>No orders yet.</p>"
      : orders.map(orderHTML).join("");
  }
  hide("ordersModal", false);
}

// STEP 10: Start the page
if (game) {
  showGameInfo();
  showPackages();
  setupLogin();

  on("myOrdersBtn", "click", showMyOrders);
  on("closeOrdersIcon", "click", () => hide("ordersModal"));
  on("closeOrdersBtn", "click", () => hide("ordersModal"));

  on("closeReceiptIcon", "click", () => hide("receiptModal"));
  on("closeReceiptBtn", "click", finishOrder);

  on("playerForm", "submit", checkPlayerId);
  document.addEventListener("change", selectPackage);
  const button = document.querySelector(".payment-button");
  if (button) button.addEventListener("click", submitOrder);
} else {
  window.location.href = "./home.html";   // no valid game: go back home
}