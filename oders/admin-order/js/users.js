// Admin Users page: shows the people who logged in (saved by js/usersStorage.js).
import { getUsers, deleteUser } from "../../../js/usersStorage.js";

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  const tableBody = document.querySelector(".data-table tbody");
  const searchInput = document.querySelector('.filters input, input[placeholder^="Search"]');
  const roleSelect = document.querySelector('select[aria-label="Role"]');
  const resultCount = document.querySelector(".result-count");
  if (!tableBody) return;

  function esc(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : text;
    return div.innerHTML;
  }

  // Orders made by each email, read from the orders the game page saves
  function getOrderStats(email) {
    let orders = [];
    try {
      orders = JSON.parse(localStorage.getItem("orders")) || [];
    } catch (e) {}
    const mine = orders.filter(o => o.email === email);
    const spent = mine.reduce((sum, o) => sum + (parseFloat(String(o.total).replace("$", "")) || 0), 0);
    return { count: mine.length, spent: spent };
  }

  function formatDate(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function rowHTML(user) {
    const stats = getOrderStats(user.email);
    const isAdmin = user.role === "admin";
    return `
      <tr data-email="${esc(user.email)}" data-role="${esc(user.role)}">
        <td>
          <span class="cell-user"
            ><span class="avatar">${esc((user.name || "?").charAt(0).toUpperCase())}</span
            ><span>${esc(user.name)} <small>${esc(user.email)}</small></span></span>
        </td>
        <td><span class="role-badge ${isAdmin ? "role-admin" : "role-customer"}">${isAdmin ? "Admin" : "Customer"}</span></td>
        <td><span class="pill ${user.status === "suspended" ? "suspended" : "active"}">${user.status === "suspended" ? "Suspended" : "Active"}</span></td>
        <td class="num">${stats.count}</td>
        <td class="num">$${stats.spent.toFixed(2)}</td>
        <td>${formatDate(user.joined)}<small style="display:block;opacity:.65">Last login ${formatDate(user.lastLogin)}</small></td>
        <td>
          <div class="row-actions">
            <button class="text-button" data-delete="${esc(user.email)}">Delete</button>
          </div>
        </td>
      </tr>`;
  }

  function render() {
    const text = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const role = roleSelect ? roleSelect.value : "all";

    const users = getUsers().slice().reverse();   // newest first
    const shown = users.filter(function (u) {
      const roleOk = role === "all" || u.role === role;
      const textOk = (u.name + " " + u.email).toLowerCase().includes(text);
      return roleOk && textOk;
    });

    tableBody.innerHTML = shown.length
      ? shown.map(rowHTML).join("")
      : '<tr><td colspan="7" style="text-align:center;padding:32px;opacity:.7">No users found.</td></tr>';

    if (resultCount) resultCount.textContent = shown.length + (shown.length === 1 ? " user" : " users");
  }

  if (searchInput) searchInput.addEventListener("input", render);
  if (roleSelect) roleSelect.addEventListener("change", render);

  tableBody.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-delete]");
    if (!btn) return;
    if (confirm("Remove " + btn.dataset.delete + " from the users list?")) {
      deleteUser(btn.dataset.delete);
      render();
    }
  });

  render();
});
