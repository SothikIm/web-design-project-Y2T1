// footer.js
// Footer code from page-ui.js: footer words and the scroll reveal.
(function () {
  // ===== Translations =====

  // NEW: the footer words go into one shared dictionary
  window.componentTranslations = window.componentTranslations || {
    en: {},
    km: {},
  };

  // English words
  Object.assign(window.componentTranslations.en, {
    tagline: "Play more. Pay less.",
    paymentPartners: "Payment partners",
    needHelp: "Need help?",
    telegram: "Telegram",
    messenger: "Messenger",
    copyright: "© 2025 topupStore. All rights reserved.",
  });

  // Khmer words
  Object.assign(window.componentTranslations.km, {
    tagline: "លេងកាន់តែច្រើន ចំណាយកាន់តែតិច។",
    paymentPartners: "ដៃគូទូទាត់ប្រាក់",
    needHelp: "ត្រូវការជំនួយ?",
    telegram: "តេឡេក្រាម",
    messenger: "មេសេនជឺ",
    copyright: "© 2025 topupStore. រក្សាសិទ្ធិគ្រប់យ៉ាង។",
  });

  // ===== Scroll reveal =====

  function initializeFooter() {
    // CHANGED: the selector list only has ".site-footer" here
    const revealElements = document.querySelectorAll(".site-footer");
    revealElements.forEach((element) => element.classList.add("reveal"));

    // Add "active" when the footer is on screen, remove it when it is not
    const scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("active", entry.isIntersecting);
        });
      },
      { threshold: 0.12 },
    );

    // Start watching the footer
    revealElements.forEach((element) => scrollObserver.observe(element));
  }

  window.initializeFooter = initializeFooter;
})();