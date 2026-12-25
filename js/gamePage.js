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

const $ = (id) => document.getElementById(id);
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
// STEP 2: Saved data (user and orders)
function load(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved === null ? fallback : JSON.parse(saved);

// ---------- Login / orders (saved in the browser) ----------
function getUser() {
  const saved = localStorage.getItem("user");
  return saved === null ? null : JSON.parse(saved);
}

function login(name, email) {
  localStorage.setItem("user", JSON.stringify({ name, email }));
  recordLogin(name, email);   // add to the admin Users list
}

function logout() {
  localStorage.removeItem("user");
  location.reload();
}
const getUser = () => load("user", null);
const getAllOrders = () => load("orders", []);
// Logged-in user's orders for this game
function getMyOrders() {
  const user = getUser();
  if (user === null){
    return [];
  }
  return getAllOrders().filter(o => o.email === user.email && o.game === game.title);
}
// Only logged-in users get their order saved
function saveOrder(order) {
  const user = getUser();
  if (user === null){
    return;
  }
  const orders = getAllOrders();
  orders.push({ ...order, email: user.email, status: "Pending" });
  localStorage.setItem("orders", JSON.stringify(orders));
}
// STEP 3: Show the game info
function showGameInfo() {

function saveOrder(id, player, pkg, payment, total) {
  const user = getUser();  // null for guests: still saved, so admin sees every order

  const orders = getAllOrders();
  orders.push({
    id,
    game: game.title,
    player,
    pkg,
    payment,
    total,
    name: user ? user.name : "Guest",
    email: user ? user.email : "guest",
    status: "Pending",
    date: new Date().toLocaleString()
  });
  localStorage.setItem("orders", JSON.stringify(orders));
}

// Mark an order as completed (called when the user clicks Done on the receipt)
function completeOrder(id) {
  const orders = getAllOrders();
  const order = orders.find(o => o.id === id);
  if (!order) return;
  order.status = "Completed";
  localStorage.setItem("orders", JSON.stringify(orders));
}

// Orders of the logged-in user for the current game
// (delete the game check if you want orders from all games)
function getMyOrders() {
  const user = getUser();
  if (user === null) return [];
  return getAllOrders().filter(o => o.email === user.email && o.game === game.title);
}

// ---------- Fill the page from the game object ----------
let verifiedPlayer = "";   // set after Check ID
let selectedPackage = null; // { label, price }

// "86 diamonds (+8 bonus)" for currency packages, the code for passes
function packageLabel(pkg) {
  if (pkg.packagesType === "currency") {
    const bonus = pkg.bonus ? ` (+${pkg.bonus} bonus)` : "";
    return Number(pkg.amount).toLocaleString() + " " + game.currency + bonus;
  }
  return pkg.code;
}

if (game) {
  document.title = game.title + " Top-Up";
  document.body.style.setProperty("--game-color", game.gameColor);
  $("gameTitle").textContent = game.title;
  $("summaryTitle").textContent = game.title;
  $("gameShortTitle").textContent = game.shortTitle;
  $("summaryShort").textContent = game.shortTitle;

  for (const id of ["gameLogo", "summaryLogo"]) {
    $(id).src = game.gameLogo;
    $(id).alt = game.title;
  }

  $("all-title").textContent = sectionTitles[game.id];
  $("pass-title").textContent = passTitles[game.id];

  if (!game.needServerId) $("server-id").hidden = true;
}
// STEP 4: Show the package cards
function packageLabel(p) {
  return p.packagesType === "currency"
    ? `${p.amount.toLocaleString()} ${game.currency}`
    : p.code;
}

function cardHTML(p, isPopular) {
  const label = esc(packageLabel(p));
  return `
    <label class="package-card">
      <input type="checkbox" name="${isPopular ? "package-popular" : "package"}" value="${label}" data-price="${p.price}" />
      ${isPopular ? '<span class="popular-tag">POPULAR</span>' : ""}
      <span class="token-icon"><img src="${esc(p.img)}" alt="" width="24" height="24"></span>
      <span class="package-info"><strong>${label}</strong></span>
      <b>$${p.price.toFixed(2)}</b>
      <i></i>
    </label>`;
}

function showCards(containerId, list, isPopular = false) {
  const gridClass = isPopular ? "package-grid popular-grid" : "package-grid";
  const cards = list.map(p => cardHTML(p, isPopular)).join("");
  $(containerId).innerHTML = `<div class="${gridClass}">${cards}</div>`;
  $("gameCurrency").textContent = game.currency + " top-up";
  $("gameLogo").src = game.gameLogo;
  $("gameLogo").alt = game.title;
  $("summaryLogo").src = game.gameLogo;
  $("summaryLogo").alt = game.title;

  // Hide server ID for games that do not use it
  if (!game.needServerId) {
    $("server-id").hidden = true;
    $("playerForm").classList.add("no-server");
  }

  function cardHTML(pkg, isPopular) {
    const label = packageLabel(pkg);
    return `
      <label class="package-card">
        <input type="radio" name="${isPopular ? "package-popular" : "package"}" value="${esc(pkg.code)}" data-label="${esc(label)}" data-price="${pkg.price}" />
        ${isPopular ? '<span class="popular-tag">POPULAR</span>' : ""}
        <span class="token-icon">◆</span>
        <span class="package-info"><strong>${esc(label)}</strong></span>
        <b>$${Number(pkg.price).toFixed(2)}</b>
        <i></i>
      </label>`;
  }

  const available = game.allPackages().filter(pkg => pkg.onSale);

  const allGrid = document.createElement("div");
  allGrid.className = "package-grid";
  allGrid.innerHTML = available.map(pkg => cardHTML(pkg, false)).join("");
  $("packageContainer").appendChild(allGrid);

  const popular = available.filter(pkg => pkg.popular);
  const popularGrid = document.createElement("div");
  popularGrid.className = "package-grid popular-grid";
  popularGrid.innerHTML = popular.map(pkg => cardHTML(pkg, true)).join("");
  $("popularContainer").appendChild(popularGrid);

  // Hide the popular section if the game has none
  if (popular.length === 0) {
    $("popularSection").hidden = true;
  }
} else {
  window.location.href = "./home.html";   // no valid game: go back home
}

function showPackages() {
  const { currency = {}, ...passes } = game.gamePackages;
  const currencyList = Object.values(currency);
  const passList = Object.values(passes);
  const popularList = [...currencyList, ...passList].filter(p => p.popular);

  showCards("popularContainer", popularList, true);
  showCards("packageContainer", currencyList);
  showCards("passContainer", passList);

  // Hide empty sections
  $("popularSection").hidden = popularList.length === 0;
  $("passSection").hidden = passList.length === 0;
}
// STEP 5: Order summary and package selection
function updateSummary() {
  $("packageValue").textContent = selectedPackage
    ? selectedPackage.label
    : "No package selected yet";

  document.querySelector(".summary-total strong").textContent =
    "$" + (selectedPackage ? selectedPackage.price.toFixed(2) : "0.00");

  // Need a verified player and a package before ordering
  document.querySelector(".payment-button").disabled =
    !(selectedPackage && verifiedPlayer);
}

function selectPackage(e) {
  if (!e.target.dataset.price){
    return; 
  }  // package cards only

  // Tick or untick the same package in both lists
  document.querySelectorAll("input[data-price]").forEach(r => {
    if (r.value === e.target.value) r.checked = e.target.checked;
  });

  // Collect ticked packages (a Map counts each one once)
  const picked = new Map();
  document.querySelectorAll("input[data-price]:checked").forEach(r => {
    picked.set(r.value, Number(r.dataset.price));
  });
document.addEventListener("change", (e) => {
  if (e.target.name === "package" || e.target.name === "package-popular") {
    // select the same package in both lists
    document.querySelectorAll("input[data-price]").forEach((r) => {
      r.checked = r.value === e.target.value;
    });

    selectedPackage = {
      label: e.target.dataset.label,
      price: Number(e.target.dataset.price)
    };
    updateSummary();
  }
});

  selectedPackage = picked.size === 0 ? null : {
    label: [...picked.keys()].join(" + "),
    price: [...picked.values()].reduce((sum, price) => sum + price, 0)
  };
  updateSummary();
}
// STEP 6: Check ID
function checkPlayerId(e) {
  e.preventDefault();
  const playerId = $("user-id-input").value.trim();
  const server = $("server-id-input").value.trim();
  const message = $("checkMessage");

  if (playerId === "" || (game.needServerId && server === "")) {
  if (id === "" || (game && game.needServerId && server === "")) {
    $("checkMessage").textContent = "Please fill in all the IDs.";
    $("checkMessage").className = "";
    verifiedPlayer = "";
    message.textContent = "Please fill in all the IDs.";
    message.className = "";
    $("playerValue").textContent = "Verify your player ID to see it here";
  } else {
    verifiedPlayer = game.needServerId ? `${playerId} (${server})` : playerId;
    message.textContent = "✓ Verified: Player67";
    message.className = "ok";
    verifiedPlayer = game && game.needServerId ? `${id} (${server})` : id;
    $("checkMessage").textContent = "✓ Verified: " + verifiedPlayer;
    $("checkMessage").className = "ok";
    $("playerValue").textContent = verifiedPlayer;
  }
  updateSummary();
}
// STEP 7: Submit order and show receipt
function submitOrder() {
  if (!selectedPackage || !verifiedPlayer){
    return;
  }
  const order = {
    id: "#TS" + Math.floor(100000 + Math.random() * 900000),
    game: game.title,
    player: verifiedPlayer,
    pkg: selectedPackage.label,
    payment: document
      .querySelector('input[name="payment"]:checked')
      .parentElement.querySelector("b").textContent,
    total: document.querySelector(".summary-total strong").textContent,
    date: new Date().toLocaleString()
  };

  saveOrder(order);
  showReceipt(order);
}
// ---------- Submit order ----------
let lastOrderId = "";   // the order shown in the receipt
document.querySelector(".payment-button").addEventListener("click", () => {
  if (!selectedPackage || !verifiedPlayer) return;

function showReceipt(o) {
  $("rcId").textContent = o.id;
  $("rcDate").textContent = o.date;
  $("rcGame").textContent = o.game;
  $("rcPlayer").textContent = o.player;
  $("rcPkg").textContent = o.pkg;
  $("rcPay").textContent = o.payment;
  $("rcTotal").textContent = o.total;
  $("receiptModal").hidden = false;
}
// STEP 8: Login and logout
function setupLogin() {
  const user = getUser();
  const modal = $("loginModal");
  const closeModal = () => { modal.hidden = true; };

  if (user === null) {
    $("loginBtn").addEventListener("click", () => { modal.hidden = false; });
  } else {
    $("loginBtn").style.display = "none";
    $("userBox").style.display = "flex";
    $("userName").textContent = user.name;
    $("userNameMenu").textContent = user.name;
    $("userEmail").textContent = user.email;
    $("userAvatar").textContent = user.name.charAt(0).toUpperCase();
  }

  $("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("loginEmail").value;
    const name = email.split("@")[0];
    localStorage.setItem("user", JSON.stringify({ name, email }));
    location.reload();
  lastOrderId = orderId;
  saveOrder(orderId, verifiedPlayer, selectedPackage.label, payment, total);

  showReceipt({
    id: orderId,
    game: game.title,
    player: String(verifiedPlayer),
    package: selectedPackage.label,
    payment,
    total,
    note: getUser() === null ? "Log in to see this order in My orders." : ""
  });

  $("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    location.reload();
  });

  $("continueGuestBtn").addEventListener("click", closeModal);
  $("closeLoginIcon").addEventListener("click", closeModal);

  $("userChip").addEventListener("click", () => {
    $("userDropdown").hidden = !$("userDropdown").hidden;
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (!$("userBox").contains(e.target)) $("userDropdown").hidden = true;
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
  $("userDropdown").hidden = true;

  const orders = getMyOrders().reverse();   // newest first
  $("ordersList").innerHTML = orders.length === 0
    ? "<p>No orders yet.</p>"
    : orders.map(orderHTML).join("");

  $("ordersModal").hidden = false;
}

function setupOrders() {
  const closeModal = () => { $("ordersModal").hidden = true; };

  $("myOrdersBtn").addEventListener("click", showMyOrders);
  $("closeOrdersIcon").addEventListener("click", closeModal);
  $("closeOrdersBtn").addEventListener("click", closeModal);
}
// STEP 10: Start the page
if (game) {
  showGameInfo();
  showPackages();
  setupLogin();
  setupOrders();

  document.addEventListener("change", selectPackage);
  $("playerForm").addEventListener("submit", checkPlayerId);
  document.querySelector(".payment-button").addEventListener("click", submitOrder);
} else {
  window.location.href = "./home.html";   // no valid game: go back home
}
$("closeOrdersIcon").addEventListener("click", () => { ordersModal.hidden = true; });
$("closeOrdersBtn").addEventListener("click", () => { ordersModal.hidden = true; });
function showReceipt(o) {
  $("rcId").textContent = o.id;
  $("rcDate").textContent = new Date().toLocaleString();
  $("rcGame").textContent = o.game;
  $("rcPlayer").textContent = o.player;
  $("rcPkg").textContent = o.package;
  $("rcPay").textContent = o.payment;
  $("rcTotal").textContent = o.total;
  $("rcNote").textContent = o.note;
  $("receiptModal").hidden = false;
}

$("closeReceiptIcon").addEventListener("click", () => { $("receiptModal").hidden = true; });
$("closeReceiptBtn").addEventListener("click", () => {
  completeOrder(lastOrderId);   // Done = paid, so the admin sees it as Completed
  $("receiptModal").hidden = true;

  // Reset the order: unselect package, un-verify player. Keep the typed IDs.
  document.querySelectorAll("input[data-price]").forEach((r) => { r.checked = false; });
  selectedPackage = null;
  verifiedPlayer = "";
  $("checkMessage").textContent = "";
  $("checkMessage").className = "";
  $("playerValue").textContent = "Verify your player ID to see it here";
  updateSummary();
});
