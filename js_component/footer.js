// footer.js
// Footer code from page-ui.js: footer words and the scroll reveal.
(function () {
  // NEW: the footer words go into one shared dictionary
  window.componentTranslations = window.componentTranslations || {
    en: {},
    km: {},
  };
  Object.assign(window.componentTranslations.en, {
    tagline: "Play more. Pay less.",
    paymentPartners: "Payment partners",
    needHelp: "Need help?",
    telegram: "Telegram",
    messenger: "Messenger",
    copyright: "© 2025 topupStore. All rights reserved.",
  });
  Object.assign(window.componentTranslations.km, {
    tagline: "លេងកាន់តែច្រើន ចំណាយកាន់តែតិច។",
    paymentPartners: "ដៃគូទូទាត់ប្រាក់",
    needHelp: "ត្រូវការជំនួយ?",
    telegram: "តេឡេក្រាម",
    messenger: "មេសេនជឺ",
    copyright: "© 2025 topupStore. រក្សាសិទ្ធិគ្រប់យ៉ាង។",
  });

  function initializeFooter() {
    // CHANGED: the selector list only has ".site-footer" here
    const revealElements = document.querySelectorAll(".site-footer");
    revealElements.forEach((element) => element.classList.add("reveal"));

    const scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("active", entry.isIntersecting);
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => scrollObserver.observe(element));
  }
  window.initializeFooter = initializeFooter;
})();



