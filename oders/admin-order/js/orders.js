// Order filter
// Lets you filter the orders table by status, game and search text.
import ordersStorage from "./ordersStorage.js";

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // ----- 1. Find the elements on the page -----
  const statusSelect = document.querySelector('select[aria-label="Status"]');
  const gameSelect = document.querySelector('select[aria-label="Game"]');
  const searchInput = document.querySelector(".search-field input");
  const resultCount = document.querySelector(".result-count");
  const tableBody = document.querySelector(".data-table tbody");

  // Stop if this page has no orders table
  if (!tableBody) return;

// Logo, colour and short name for each game (keyed by the title saved in the order)
const GAMES = {
  "mobile legend bang bang": { code: "mlbb", label: "MLBB", name: "Mobile Legends: Bang Bang", logo: "mlbb_logo.jpg", color: "#5b7cff" },
  "magic chess go go": { code: "mcgg", label: "MCGG", name: "Magic Chess: Go Go", logo: "mcgg_logo.png", color: "#9965f4" },
  "pubg mobile": { code: "pubg", label: "PUBG", name: "PUBG Mobile", logo: "pubg_logo.webp", color: "#f2a900" },
};

function getGameInfo(title) {
  const key = String(title || "").trim().toLowerCase();
  return GAMES[key] || { code: "other", label: title || "", name: title || "", logo: "", color: "#888" };
}

function buildTable(order){
  const g = getGameInfo(order.game);
  const isCompleted = order.status === "completed";
  const statusClass = isCompleted ? "status-completed" : "status-pending";
  const statusLabel = isCompleted ? "Completed" : "Pending";
  const statusKm = isCompleted ? "បានបញ្ចប់" : "កំពុងរង់ចាំ";
  tableBody.innerHTML += `
  <tr class="clickable">
                        <td><strong>${order.id}</strong><small>${order.date}</small></td>
                        <td>${order.customer}<small>${order.email}</small></td>
                        <td>
                          <span class="cell-game"
                            ><div class="game-logo game-logo-${g.code}" style="--game: ${g.color}">
                              ${g.logo ? `<img alt="${g.name} logo" src="../../asset/${g.logo}" />` : ""}
                            </div>
                            ${g.label}</span>
                        </td>
                        <td>${order.package}</td>
                        <td class="mono">${order.playerId}</td>
                        <td>${order.payment}</td>
                        <td class="num">${order.total}</td>
                        <td>
                          <span class="status-badge ${statusClass}"
                            ><svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.8"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx="12" cy="12" r="9"></circle>
                              <path d="M12 7v5l3 2"></path></svg
                            ><span data-en="${statusLabel}" data-km="${statusKm}">${statusLabel}</span></span
                          >
                        </td>
                        <td>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m9 18 6-6-6-6"></path>
                          </svg>
                        </td>
                      </tr>
`;
}

let orders = ordersStorage;
orders.forEach(order => buildTable(order));

  // Get the order rows BEFORE adding the "No orders found" row
  const rows = Array.from(tableBody.querySelectorAll("tr"));
  const emptyRow = createEmptyRow();

  // ----- 2. Listen for changes -----
//   when the status dropdown changes, run filterOrders." The search box uses input, so it filters as you type.
  if (statusSelect) statusSelect.addEventListener("change", filterOrders);  
  if (gameSelect) gameSelect.addEventListener("change", filterOrders);
  if (searchInput) searchInput.addEventListener("input", filterOrders);

  // Clear all orders (asks first, then empties the saved orders and reloads)
  const clearBtn = document.getElementById("clearOrdersBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (confirm("Delete ALL orders? This cannot be undone.")) {
        localStorage.removeItem("orders");
        location.reload();
      }
    });
  }

  // ----- 3. Run once when the page loads -----
  updateOrderCounts();
  filterOrders();

  // ----- Functions -----

  // Show only the rows that match all three filters
  function filterOrders() {
    const selectedStatus = statusSelect ? statusSelect.value : "all";
    const selectedGame = gameSelect ? gameSelect.value : "all";
    const searchText = searchInput ? searchInput.value.trim().toLowerCase() : "";

    let shownCount = 0;

    rows.forEach(function (row) {
      const statusMatches = selectedStatus === "all" || getStatus(row) === selectedStatus;
      const gameMatches = selectedGame === "all" || getGame(row) === selectedGame;
      const searchMatches = getRowText(row).includes(searchText); // "" matches every row

      const isMatch = statusMatches && gameMatches && searchMatches;
      showElement(row, isMatch);

      if (isMatch) shownCount++;
    });

    showElement(emptyRow, shownCount === 0);

    if (resultCount) {
      const word = shownCount === 1 ? "order" : "orders";
      resultCount.textContent = shownCount + " " + word;
    }
  }

  // Returns "pending", "completed" or "" (unknown)
  function getStatus(row) {
    const badge = row.querySelector(".status-badge");

    if (!badge) return "";
    if (badge.classList.contains("status-pending")) return "pending";
    if (badge.classList.contains("status-completed")) return "completed";
    return "";
  }

  // Returns the game name in lowercase, for example "mlbb"
  function getGame(row) {
    const cell = row.querySelector(".cell-game");

    if (!cell) return "";
    return cell.textContent.trim().toLowerCase();
  }

  // Returns all the text in a row, used for searching
  function getRowText(row) {
    // /\s+/g means "any run of spaces or new lines"
    return row.textContent.replace(/\s+/g, " ").toLowerCase();
  }

  // Show or hide an element
  function showElement(element, shouldShow) {
    element.hidden = !shouldShow;
    element.style.display = shouldShow ? "" : "none";
  }

  // Make the "No orders found" row and add it to the table
  function createEmptyRow() {
    const row = document.createElement("tr");
    row.innerHTML =
      '<td colspan="9" style="text-align:center;padding:32px;opacity:.7">No orders found.</td>';
    tableBody.appendChild(row);
    return row;
  }

  // Put the totals in the dropdown and sidebar, for example "Pending (4)"
  function updateOrderCounts() {
    const pendingCount = countByStatus("pending");
    const completedCount = countByStatus("completed");

    if (statusSelect) {
      Array.from(statusSelect.options).forEach(function (option) {
        if (option.value === "pending") {
          option.textContent = "Pending (" + pendingCount + ")";
        }
        if (option.value === "completed") {
          option.textContent = "Completed (" + completedCount + ")";
        }
      });
    }

    const sidebarBadge = document.querySelector('.admin-sidebar a[data-section="orders"] b');
    if (sidebarBadge) sidebarBadge.textContent = pendingCount;
  }

  // Count how many rows have a certain status
  function countByStatus(status) {
    return rows.filter(function (row) {
      return getStatus(row) === status;
    }).length;
  }
});

