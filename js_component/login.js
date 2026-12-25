// login.js
// Login modal code from page-ui.js.
(function () {
  // ===== Translations =====

  // NEW: the login modal words go into one shared dictionary
  window.componentTranslations = window.componentTranslations || {
    en: {},
    km: {},
  };

  // English words
  Object.assign(window.componentTranslations.en, {
    loginTitle: "Welcome back",
    loginDesc:"Log in to view your orders. You can also continue without an account.",
    emailLabel: "Email address",
    emailPlaceholder: "name@example.com",
    passwordLabel: "Password",
    continueGuest: "Continue as guest",
  });

  // Khmer words
  Object.assign(window.componentTranslations.km, {
    loginTitle: "សូមស្វាគមន៍ការត្រឡប់មកវិញ",
    loginDesc:"ចូលគណនីដើម្បីមើលការបញ្ជាទិញរបស់អ្នក។ អ្នកក៏អាចបន្តដោយមិនបាច់មានគណនីបានដែរ។",
    emailLabel: "អាសយដ្ឋានអ៊ីមែល",
    emailPlaceholder: "name@example.com",
    passwordLabel: "ពាក្យសម្ងាត់",
    continueGuest: "បន្តជាភ្ញៀវ",
  });

  function initializeLogin() {
    const loginModal =
      document.getElementById("loginModal") ||
      document.getElementById("loginPopup");

    // ===== Open and close =====

    function openModal(modal) {
      if (!modal) return;
      modal.hidden = false;
      if (modal.id === "loginPopup") {
        modal.classList.add("show");
      }
    }

    function closeModal(modal) {
      if (!modal) return;
      modal.hidden = true;
      modal.classList.remove("show");
    }

    // ===== Submit the login form =====

    function handleLoginSubmit(event) {
      event.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const name = email.split("@")[0];
      const role = window.getUserRole(email);
      const user = {
        email,
        name,
        role,
      };
      localStorage.setItem("loggedInUser", JSON.stringify(user));
      // add to the admin Users list (usersStorage.js is an ES module, so load it with import())
      import("../js/usersStorage.js").then((m) => m.recordLogin(name, email, role));
      closeModal(loginModal);
      window.updateUIForLoggedInUser(user);
    }

    document
      .getElementById("loginForm")
      ?.addEventListener("submit", handleLoginSubmit);

    // ===== Buttons that open the modal =====

    const loginButton =
      document.getElementById("loginBtn") ||
      document.querySelector(".login-button");
    loginButton?.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(loginModal);
    });
    document
      .getElementById("ordersLoginButton")
      ?.addEventListener("click", () => {
        openModal(loginModal);
      });

    // ===== Ways to close the modal =====

    // Close icon and close button
    ["closeLoginIcon", "closeButton"].forEach((id) => {
      document
        .getElementById(id)
        ?.addEventListener("click", () => closeModal(loginModal));
    });

    // Continue as guest
    ["continueGuestBtn", "guestButton"].forEach((id) => {
      document
        .getElementById(id)
        ?.addEventListener("click", () => closeModal(loginModal));
    });

    // A click outside the box
    loginModal?.addEventListener("click", (event) => {
      if (event.target === loginModal) closeModal(loginModal);
    });

    // CHANGED: the original Escape listener closed both modals,
    // this one only closes the login modal
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal(loginModal);
      }
    });

    // ===== Show or hide the password =====

    const passwordInput = document.getElementById("loginPassword");
    const passwordToggle = document.getElementById("togglePassword");
    const visibilityOff = document.getElementById("visibilityOff");
    const visibilityOn = document.getElementById("visibilityOn");

    passwordToggle?.addEventListener("click", () => {
      const isPasswordHidden = passwordInput.type === "password";
      passwordInput.type = isPasswordHidden ? "text" : "password";
      visibilityOff.hidden = !isPasswordHidden;
      visibilityOn.hidden = isPasswordHidden;
      passwordToggle.setAttribute(
        "aria-label",
        isPasswordHidden ? "Hide password" : "Show password",
      );
    });
  }

  window.initializeLogin = initializeLogin;
})();