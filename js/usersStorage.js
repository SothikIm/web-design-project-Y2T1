// Keeps the list of people who logged in to the website (localStorage key "users").
// Used by the customer pages (to record a login) and by the admin Users page (to show them).
const USERS_KEY = "users";

export function getUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {
    // bad data: start with an empty list
  }
  return [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Call this every time someone logs in.
// A new email is added to the list; a known email only gets its last login updated.
export function recordLogin(name, email, role) {
  const userRole = role === "admin" ? "admin" : "customer";
  const users = getUsers();
  const now = new Date().toISOString();
  const found = users.find(u => u.email === email);

  if (found) {
    found.name = name;
    found.role = userRole;
    found.lastLogin = now;
    found.loginCount = (found.loginCount || 1) + 1;
  } else {
    users.push({ name, email, role: userRole, status: "active", joined: now, lastLogin: now, loginCount: 1 });
  }
  saveUsers(users);
}

export function deleteUser(email) {
  saveUsers(getUsers().filter(u => u.email !== email));
}
