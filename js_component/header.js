// header.js
// Header code from page-ui.js: language button, dark mode button,
// logged-in profile menu and logout.
(function () {
  // ADDED: admin/client check, from here down to window.getUserRole
  // ===== Admin and client roles =====

  // Emails listed here are admins (write them in lowercase).
  // Everyone else is a client.
  const userRoles = {
    "admin@example.com": "admin",
    "owner@example.com": "admin",
  };

  function getUserRole(email) {
    return userRoles[email.trim().toLowerCase()] || "client";
  }

  // login.js can use this function too
  window.getUserRole = getUserRole;

  // ===== Translations =====

  // NEW: the header words go into one shared dictionary
  window.componentTranslations = window.componentTranslations || {
    en: {},
    km: {},
  };
  Object.assign(window.componentTranslations.en, {
    aboutUs: "About us",
    login: "Log in",
    // ADDED: English word for the admin link
    adminPanel: "Admin panel",
  });
  Object.assign(window.componentTranslations.km, {
    aboutUs: "អំពីយើង",
    login: "ចូលគណនី",
    // ADDED: Khmer word for the admin link
    adminPanel: "ផ្ទាំងគ្រប់គ្រង",
  });

  function initializeHeader(translations) {
    const languageButton = document.querySelector(".language-button");
    const themeButton = document.querySelector(".icon-button");
    const savedLanguage = localStorage.getItem("lang");
    let currentLanguage = savedLanguage === "km" ? "km" : "en";

    // ===== Change the language of the page =====

    function setLanguage(language) {
      currentLanguage = language;
      localStorage.setItem("lang", language);
      document.documentElement.lang = language;

      if (languageButton) {
        languageButton.textContent = language === "en" ? "EN" : "ខ្មែរ";
        languageButton.setAttribute(
          "aria-label",
          language === "en" ? "Switch language" : "ប្តូរភាសា",
        );
      }

      const pageTranslations =
        translations?.[language] ||
        translations?.[language === "km" ? "km" : "en"] ||
        {};
      // CHANGED: was baseTranslations[language]
      const dictionary = {
        ...window.componentTranslations[language],
        ...pageTranslations,
      };

      // Text with data-en and data-km
      document.querySelectorAll("[data-en][data-km]").forEach((element) => {
        element.textContent = element.dataset[language];
      });

      // Text with data-i18n
      document.querySelectorAll("[data-i18n]").forEach((element) => {
        const translatedText = dictionary[element.dataset.i18n];
        if (translatedText !== undefined) {
          element.textContent = translatedText;
        } else {
          // NEW: the key is not in the dictionary, so data-i18n holds the Khmer text.
          // Save the English text that is written between the tags (only once).
          if (element.dataset.englishText === undefined) {
            element.dataset.englishText = element.textContent;
          }

          // Show Khmer when the language is km, and the saved English text otherwise
          if (language === "km") {
            element.textContent = element.dataset.i18n;
          } else {
            element.textContent = element.dataset.englishText;
          }
        }
      });

      // Placeholders with data-en-placeholder and data-km-placeholder
      document
        .querySelectorAll("[data-en-placeholder][data-km-placeholder]")
        .forEach((input) => {
          input.placeholder = input.dataset[`${language}Placeholder`];
        });

      // Placeholders with data-i18n-placeholder
      document.querySelectorAll("[data-i18n-placeholder]").forEach((input) => {
        const translatedPlaceholder = dictionary[input.dataset.i18nPlaceholder];
        if (translatedPlaceholder !== undefined) {
          input.placeholder = translatedPlaceholder;
        }
      });

      window.translatePage?.(language);
    }

    // ===== Language button =====

    if (languageButton) {
      setLanguage(currentLanguage);
      languageButton.addEventListener("click", () => {
        setLanguage(currentLanguage === "en" ? "km" : "en");
      });
    }

    // ===== Dark mode button =====

    if (themeButton) {
      if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark");
      }

      themeButton.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem(
          "theme",
          document.body.classList.contains("dark") ? "dark" : "light",
        );
      });
    }

    // ===== Helper functions =====

    function setElementText(id, text) {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    }

    function updateOrdersVisibility(isLoggedIn) {
      const signedInOrders = document.getElementById("ordersSignedIn");
      const signedOutOrders = document.getElementById("ordersSignedOut");
      if (signedInOrders) signedInOrders.hidden = !isLoggedIn;
      if (signedOutOrders) signedOutOrders.hidden = isLoggedIn;
    }

    // ADDED: shows or hides the admin link
    function updateAdminVisibility(isAdmin) {
      const adminLink = document.getElementById("adminLink");
      if (adminLink) {
        adminLink.hidden = !isAdmin;
        adminLink.style.display = isAdmin ? "" : "none";
      }
    }

    // ===== What the header shows when logged in =====

    function updateUIForLoggedInUser(user) {
      const loginButton = document.getElementById("loginBtn");
      const profileMenu = document.getElementById("profileMenu");

      if (profileMenu) {
        if (loginButton) {
          loginButton.hidden = true;
          loginButton.style.display = "none";
        }
        profileMenu.style.display = "block";
      }

      setElementText("userNameDisplay", user.name);
      const displayName = user.name.trim() || user.email;
      const firstLetter = displayName.charAt(0) || "U";
      setElementText("userAvatar", firstLetter.toUpperCase());
      setElementText("name", user.name);
      setElementText("email", user.email);
      setElementText("adminName", displayName);
      setElementText("adminEmail", user.email);
      setElementText("adminAvatar", firstLetter.toUpperCase());
      updateOrdersVisibility(true);
      // ADDED: show the admin link only for admins
      updateAdminVisibility(getUserRole(user.email) === "admin");
    }

    // ===== What the header shows when logged out =====

    function updateUIForLoggedOutUser() {
      const loginButton = document.getElementById("loginBtn");
      const profileMenu = document.getElementById("profileMenu");
      const dropdownList = document.getElementById("dropdownList");
      const profileTrigger = profileMenu?.querySelector(".profile-trigger");

      if (profileMenu) {
        if (loginButton) {
          loginButton.hidden = false;
          loginButton.style.display = "";
        }
        profileMenu.style.display = "none";
      }
      dropdownList?.classList.remove("show");
      profileTrigger?.setAttribute("aria-expanded", "false");
      updateOrdersVisibility(false);
      setElementText("adminName", "Store Admin");
      setElementText("adminEmail", "admin@topupstore.com");
      setElementText("adminAvatar", "S");
      // ADDED: hide the admin link after logout
      updateAdminVisibility(false);
    }

    // ===== Check for a saved user =====

    function restoreLoggedInUser() {
      const storedUser = localStorage.getItem("loggedInUser");
      if (!storedUser) {
        updateUIForLoggedOutUser();
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        if (
          !user ||
          typeof user.name !== "string" ||
          typeof user.email !== "string"
        ) {
          console.error("Stored logged-in user data is invalid.");
          updateUIForLoggedOutUser();
          return;
        }
        updateUIForLoggedInUser(user);
      } catch (error) {
        console.error("Unable to restore the logged-in user.", error);
        updateUIForLoggedOutUser();
      }
    }

    // NEW: login.js needs this function after the login form is submitted
    window.updateUIForLoggedInUser = updateUIForLoggedInUser;

    // ===== Profile dropdown menu =====

    const profileMenu = document.getElementById("profileMenu");
    const dropdownList = document.getElementById("dropdownList");
    if (profileMenu && dropdownList) {
      const profileTrigger = profileMenu.querySelector(".profile-trigger");

      // Open or close when the profile button is clicked
      profileTrigger?.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = dropdownList.classList.toggle("show");
        profileTrigger.setAttribute("aria-expanded", String(isOpen));
      });

      // Close when clicking outside the menu
      document.addEventListener("click", (event) => {
        if (!profileMenu.contains(event.target)) {
          dropdownList.classList.remove("show");
          profileTrigger?.setAttribute("aria-expanded", "false");
        }
      });

      // Close when pressing Escape
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          dropdownList.classList.remove("show");
          profileTrigger?.setAttribute("aria-expanded", "false");
        }
      });
    }

    restoreLoggedInUser();

    // ===== Logout button =====

    document
      .getElementById("logoutButton")
      ?.addEventListener("click", (event) => {
        event.stopPropagation();
        localStorage.removeItem("loggedInUser");
        updateUIForLoggedOutUser();
      });
  }

  window.initializeHeader = initializeHeader;
})();





