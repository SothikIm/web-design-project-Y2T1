import { getGames } from "./gamesData.js";

const params = new URLSearchParams(window.location.search);
const gameId = Number(params.get("id"));
const game = getGames().find(g => g.id === gameId );
// Do not modify any lines above this

// Modify your code here

// ---------- Small helpers ----------
const $ = (id) => document.getElementById(id);

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Login / orders (saved in the browser) ----------
function getUser() {
  const saved = localStorage.getItem("user");
  return saved === null ? null : JSON.parse(saved);
}

function login(name, email) {
  localStorage.setItem("user", JSON.stringify({ name, email }));
}

function logout() {
  localStorage.removeItem("user");
  location.reload();
}

function getAllOrders() {
  const saved = localStorage.getItem("orders");
  return saved === null ? [] : JSON.parse(saved);
}

function saveOrder(id, player, pkg, payment, total) {
  const user = getUser();
  if (user === null) return;

  const orders = getAllOrders();
  orders.push({
    id,
    game: game.title,
    player,
    pkg,
    payment,
    total,
    email: user.email,
    status: "Pending",
    date: new Date().toLocaleString()
  });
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

if (game) {
  document.title = game.title + " Top-Up";
  $("gameTitle").textContent = game.title;
  $("summaryTitle").textContent = game.title;
  $("gameShortTitle").textContent = game.shortTitle;
  $("summaryShort").textContent = game.shortTitle;
  $("gameLogo").src = game.gameLogo;
  $("gameLogo").alt = game.title;
  $("summaryLogo").src = game.gameLogo;
  $("summaryLogo").alt = game.title;

  // Hide server ID for games that do not use it
  if (!game.hasServer) {
    $("server-id").hidden = true;
  }

  // Build the package cards from gamePackages
  function makeLabel(group, name) {
    return isNaN(name)
      ? name                                          // "Weekly Pass"
      : Number(name).toLocaleString() + " " + group;  // "86 diamonds"
  }

  function cardHTML(label, price, isPopular) {
    return `
      <label class="package-card">
        <input type="radio" name="${isPopular ? "package-popular" : "package"}" value="${esc(label)}" data-price="${price}" />
        ${isPopular ? '<span class="popular-tag">POPULAR</span>' : ""}
        <span class="token-icon">◆</span>
        <span class="package-info"><strong>${esc(label)}</strong></span>
        <b>$${price.toFixed(2)}</b>
        <i></i>
      </label>`;
  }

  // All options
  const box = $("packageContainer");
  for (const group in game.gamePackages) {
    const grid = document.createElement("div");
    grid.className = "package-grid";
    for (const name in game.gamePackages[group]) {
      const price = game.gamePackages[group][name];
      grid.innerHTML += cardHTML(makeLabel(group, name), price, false);
    }
    box.appendChild(grid);
  }

  // Popular choices
  const popularGrid = document.createElement("div");
  popularGrid.className = "package-grid popular-grid";
  for (const name of game.popular || []) {
    for (const group in game.gamePackages) {
      if (name in game.gamePackages[group]) {
        const price = game.gamePackages[group][name];
        popularGrid.innerHTML += cardHTML(makeLabel(group, name), price, true);
      }
    }
  }
  $("popularContainer").appendChild(popularGrid);

  // Hide the popular section if the game has none
  if (!game.popular || game.popular.length === 0) {
    $("popularSection").hidden = true;
  }
} else {
  window.location.href = "./home.html";   // no valid game: go back home
}

// ---------- Summary: package, total, submit button ----------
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

document.addEventListener("change", (e) => {
  if (e.target.name === "package" || e.target.name === "package-popular") {
    // select the same package in both lists
    document.querySelectorAll("input[data-price]").forEach((r) => {
      if (r.value === e.target.value) r.checked = true;
    });

    selectedPackage = {
      label: e.target.value,
      price: Number(e.target.dataset.price)
    };
    updateSummary();
  }
});

// ---------- Check ID ----------
$("playerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("user-id-input").value.trim();
  const server = $("server-id-input").value.trim();

  if (id === "" || (game && game.hasServer && server === "")) {
    $("checkMessage").textContent = "Please fill in all the IDs.";
    verifiedPlayer = "";
    $("playerValue").textContent = "Verify your player ID to see it here";
  } else {
    verifiedPlayer = game && game.hasServer ? `${id} (${server})` : id;
    $("checkMessage").textContent = "✓ Verified: Player67";
    $("checkMessage").className = "ok";
    $("playerValue").textContent = verifiedPlayer;
  }
  updateSummary();
});


// ---------- Submit order ----------
document.querySelector(".payment-button").addEventListener("click", () => {
  if (!selectedPackage || !verifiedPlayer) return;

  const orderId = "#TS" + Math.floor(100000 + Math.random() * 900000);
  const payment = document
    .querySelector('input[name="payment"]:checked')
    .parentElement.querySelector("b").textContent;
  const total = document.querySelector(".summary-total strong").textContent;

  saveOrder(orderId, verifiedPlayer, selectedPackage.label, payment, total);

  showReceipt({
    id: orderId,
    game: document.querySelector("h1").textContent,
    player: document.querySelector(".summary-player")?.textContent || String(verifiedPlayer),
    package: selectedPackage.label,
    payment,
    total,
    note: getUser() === null ? "Log in to see this order in My orders." : ""
  });
});

// ---------- Login button / user box ----------
const loginBtn = $("loginBtn");
const loginModal = $("loginModal");
const currentUser = getUser();

if (currentUser === null) {
  loginBtn.addEventListener("click", () => { loginModal.hidden = false; });
} else {
  loginBtn.style.display = "none";
  $("userBox").style.display = "flex";
  $("userName").textContent = currentUser.name;
  $("userNameMenu").textContent = currentUser.name;
  $("userEmail").textContent = currentUser.email;
  $("userAvatar").textContent = currentUser.name.charAt(0).toUpperCase();
}

$("userChip").addEventListener("click", () => {
  $("userDropdown").hidden = !$("userDropdown").hidden;
});

// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
  if (!$("userBox").contains(e.target)) {
    $("userDropdown").hidden = true;
  }
});

$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("loginEmail").value;
  login(email.split("@")[0], email);   // chiko@gmail.com -> chiko
  location.reload();
});

$("logoutBtn").addEventListener("click", logout);
$("continueGuestBtn").addEventListener("click", () => { loginModal.hidden = true; });
$("closeLoginIcon").addEventListener("click", () => { loginModal.hidden = true; });

// ---------- My orders modal ----------
const ordersModal = $("ordersModal");

$("myOrdersBtn").addEventListener("click", () => {
  $("userDropdown").hidden = true;

  const orders = getMyOrders();
  const list = $("ordersList");
  list.innerHTML = orders.length === 0 ? "<p>No orders yet.</p>" : "";

  for (let i = orders.length - 1; i >= 0; i--) {
    const o = orders[i];
    list.innerHTML += `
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
  ordersModal.hidden = false;
});

$("closeOrdersIcon").addEventListener("click", () => { ordersModal.hidden = true; });
$("closeOrdersBtn").addEventListener("click", () => { ordersModal.hidden = true; });
function showReceipt(o) {
  rcId.textContent = o.id;
  rcDate.textContent = new Date().toLocaleString();
  rcGame.textContent = o.game;
  rcPlayer.textContent = o.player;
  rcPkg.textContent = o.package;
  rcPay.textContent = o.payment;
  rcTotal.textContent = o.total;
  receiptModal.hidden = false;
}