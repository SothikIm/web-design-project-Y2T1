// about.js
// About us modal code from page-ui.js.
(function () {
  // ===== Translations =====

  // NEW: the about modal words go into one shared dictionary
  window.componentTranslations = window.componentTranslations || {
    en: {},
    km: {},
  };

  // English words
  Object.assign(window.componentTranslations.en, {
    aboutModalTitle: "Top-ups made simple.",
    aboutModalDesc:
      "topupStore helps Cambodian gamers buy diamonds and tokens quickly, safely, and at a fair price. We support local payments and are here when you need help.",
    closeBtn: "Close",
  });

  // Khmer words
  Object.assign(window.componentTranslations.km, {
    aboutModalTitle: "ការបញ្ចូលទឹកប្រាក់កាន់តែងាយស្រួល។",
    aboutModalDesc:
      "topupStore ជួយអ្នកលេងហ្គេមនៅកម្ពុជាទិញពេជ្រ និង Tokens បានយ៉ាងរហ័ស សុវត្ថិភាព និងតម្លៃសមរម្យ។ យើងគាំទ្រការទូទាត់ក្នុងស្រុក និងត្រៀមខ្លួនជួយអ្នកគ្រប់ពេល។",
    closeBtn: "បិទ",
  });

  function initializeAbout() {
    const aboutModal = document.getElementById("aboutModal");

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

    // ===== "About us" link opens the modal =====

    const aboutLink = document.querySelector('.text-link[href="#about"]');
    aboutLink?.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(aboutModal);
    });

    // ===== Ways to close the modal =====

    // The close icon
    document
      .getElementById("closeModalIcon")
      ?.addEventListener("click", () => closeModal(aboutModal));

    // The close button
    document
      .getElementById("closeModalBtn")
      ?.addEventListener("click", () => closeModal(aboutModal));

    // A click on the dark area outside the box
    aboutModal?.addEventListener("click", (event) => {
      if (event.target === aboutModal) closeModal(aboutModal);
    });

    // CHANGED: the original Escape listener closed both modals,
    // this one only closes the about modal
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal(aboutModal);
      }
    });
  }

  window.initializeAbout = initializeAbout;
})();




























