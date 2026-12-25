// Reads the orders the customer pages save in localStorage under "orders"
// (see saveOrder in js/gamePage.js) and converts them to the shape the admin table uses.
const STORAGE_KEY = "orders";

function loadOrders() {
  let saved = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(parsed)) saved = parsed;
  } catch (e) {
    // bad data: show no orders
  }

  // newest first
  return saved.slice().reverse().map(function (o) {
    return {
      id: o.id,
      date: o.date || "",
      createdAt: o.createdAt,
      customer: o.name || o.email || "Guest",
      email: o.email || "",
      game: o.game,
      package: o.pkg,
      playerId: o.player,
      payment: o.payment,
      total: o.total,
      status: String(o.status || "pending").toLowerCase(),
    };
  });
}

const ordersStorage = loadOrders();

export default ordersStorage;
