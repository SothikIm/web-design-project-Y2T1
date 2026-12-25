import gs from "./storage.js";

const gamesContainer = document.getElementById("gamesContainer");

const games = gs.getGames();

function lightenColor(hex, amount = 0.95) {
    // Remove #
    hex = hex.replace("#", "");

    // Convert HEX to RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Mix with white
    const newR = Math.round(r + (255 - r) * amount);
    const newG = Math.round(g + (255 - g) * amount);
    const newB = Math.round(b + (255 - b) * amount);

    // Convert RGB back to HEX
    return "#" + [newR, newG, newB]
        .map(value => value.toString(16).padStart(2, "0"))
        .join("");
}

games.forEach(game => {
    gamesContainer.innerHTML += `
        <a
            href="game.html?id=${game.id}"
            href="./game.html?id=${game.id}"
            class="game-card"
            style="--game: ${game.gameColor}"
        >
            <div class="game-art" style="background-color: ${lightenColor(game.gameColor)};">
                <div class="game-logo game-logo-large">
                    <img src="${game.gameLogo}" alt="${game.title}">
                </div>
            </div>

            <div class="game-card-info">
                <div>
                    <span>${game.shortTitle}</span>
                    <h3>${game.title}</h3>
                </div>
                <span class="card-arrow">→</span>
            </div>
        </a>
    `;
});
//log in(acc)*
{
  const el = (id) => document.getElementById(id);
  const user = JSON.parse(localStorage.getItem("user"));

  // Account button
  el("homeUser").hidden = !user;
  el("homeLogin").hidden = !!user;
  if (user) {
    el("homeName").textContent = el("homeName2").textContent = user.name;
    el("homeEmail").textContent = user.email;
    el("homeAvatar").textContent = user.name[0].toUpperCase();
  }

  el("homeLogin").onclick = () => {
    const email = prompt("Enter your email");
    if (!email || !email.includes("@")){
        return;
    }
    localStorage.setItem("user", JSON.stringify({ name: email.split("@")[0], email }));
    location.reload();
  };

  el("homeLogout").onclick = () => {
    localStorage.removeItem("user");
    location.reload();
  };

  // Order history
  function show(filter) {
    const all = JSON.parse(localStorage.getItem("orders")) || [];
    const mine = all.filter(o => o.email === user.email).reverse();
    const total = mine.reduce((sum, o) => sum + Number(o.total.replace(/[$,]/g, "")), 0);

    el("homeStats").innerHTML = `
      <div>Orders<b>${mine.length}</b></div>
      <div>Total spent<b>$${total.toFixed(2)}</b></div>`;

    el("homeTabs").querySelectorAll("button").forEach(btn => {
      const f = btn.dataset.filter;
      btn.querySelector("span").textContent =
        mine.filter(o => f === "All" || o.status === f).length;
      btn.classList.toggle("active", f === filter);
    });

    const list = mine.filter(o => filter === "All" || o.status === filter);
    el("homeList").innerHTML = list.map(o => {
      const [id, img] = /magic/i.test(o.game) ? [2, "mcgg_logo.png"]
        : /pubg/i.test(o.game) ? [3, "pubg_logo.webp"]
        : [1, "mlbb_logo.jpg"];
      return `
        <article class="order">
          <img src="./asset/${img}" alt="">
          <div class="info">
            <b class="pkg">${o.pkg}</b>
            <span class="badge ${o.status}">${o.status}</span>
            <small>${o.game}</small>
            <div class="cols">
              <div><small>ORDER NUMBER</small>${o.id}</div>
              <div><small>PLAYER</small>${o.player}</div>
              <div><small>PAYMENT METHOD</small>${o.payment}</div>
              <div><small>DATE</small>${o.date}</div>
            </div>
          </div>
          <div class="side">
            <b>${o.total}</b>
            <a href="./game.html?id=${id}">Buy again</a>
          </div>
        </article>`;
    }).join("") || "<p>No orders here yet.</p>";
  }

  el("homeOrders").onclick = () => {
    show("All");
    el("homeDialog").showModal();
  };

  el("homeTabs").onclick = (e) => {
    const btn = e.target.closest("button");
    if (btn) show(btn.dataset.filter);
  };
}