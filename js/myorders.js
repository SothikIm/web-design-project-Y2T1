const el = id => document.getElementById(id);
const user = JSON.parse(localStorage.getItem("user"));
const all = JSON.parse(localStorage.getItem("orders")) || [];
const mine = user ? all.filter(o => o.email === user.email).reverse() : [];

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function show(filter) {
  const total = mine.reduce((sum, o) => sum + Number(o.total.replace(/[$,]/g, "")), 0);
  el("stats").innerHTML = `
    <div>Orders<b>${mine.length}</b></div>
    <div>Total spent<b>$${total.toFixed(2)}</b></div>`;

  el("tabs").querySelectorAll("button").forEach(btn => {
    const f = btn.dataset.filter;
    btn.querySelector("span").textContent =
      mine.filter(o => f === "All" || o.status === f).length;
    btn.classList.toggle("active", f === filter);
  });

  const list = mine.filter(o => filter === "All" || o.status === filter);
  const empty = user ? "No orders here yet." : "Log in on the game page to see your orders.";

  el("list").innerHTML = list.map(o => {
    const [id, img] = /magic/i.test(o.game) ? [2, "mcgg_logo.png"]
      : /pubg/i.test(o.game) ? [3, "pubg_logo.webp"]
      : [1, "mlbb_logo.jpg"];
    return `
      <article class="order">
        <img src="./asset/${img}" alt="">
        <div class="info">
          <b class="pkg">${esc(o.pkg)}</b>
          <span class="badge ${esc(o.status)}">${esc(o.status)}</span>
          <small>${esc(o.game)}</small>
          <div class="cols">
            <div><small>Order number</small>${esc(o.id)}</div>
            <div><small>Player</small>${esc(o.player)}</div>
            <div><small>Payment method</small>${esc(o.payment)}</div>
            <div><small>Date</small>${esc(o.date)}</div>
          </div>
        </div>
        <div class="side">
          <b>${esc(o.total)}</b>
          <a href="./game.html?id=${id}">Buy again</a>
        </div>
      </article>`;
  }).join("") || `<p>${empty}</p>`;
}

el("tabs").onclick = e => {
  const btn = e.target.closest("button");
  if (btn) show(btn.dataset.filter);
};

// el("logout").hidden = !user;
// el("logout").onclick = () => {
//   localStorage.removeItem("user");
//   location.href = "./home.html";
// };

show("All");
