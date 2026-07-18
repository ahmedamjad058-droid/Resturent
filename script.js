/* =========================================================
   Spice Garden — JavaScript
   This file adds interactivity:
   - Mobile menu open/close
   - Sticky header on scroll
   - Active nav link highlighting
   - Menu category filters
   - Contact form validation + thank-you message
   - Scroll reveal animations
   - Dynamic copyright year
   ========================================================= */

/* Wait until the full HTML page is loaded before running code */
document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initStickyHeader();
  initActiveNavOnScroll();
  initMenuFilters();
  initContactForm();
  initScrollReveal();
  initCopyrightYear();
});

/* ---------- 1. Mobile navigation (hamburger) ---------- */
function initMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const links = document.querySelectorAll(".nav-link");

  if (!toggle || !menu) return;

  // Open / close menu when hamburger is clicked
  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.classList.toggle("active", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  // Close menu after clicking any nav link (important on phones)
  links.forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.classList.remove("active");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    });
  });
}

/* ---------- 2. Sticky header style after scrolling ---------- */
function initStickyHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  const updateHeader = () => {
    // Add .scrolled when user scrolls past 60px
    if (window.scrollY > 60) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

/* ---------- 3. Highlight current section in the navbar ---------- */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if (!sections.length || !navLinks.length) return;

  const setActiveLink = () => {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`
          );
        });
      }
    });
  };

  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();
}

/* ---------- 4. Menu category filters (All / Starters / Mains / Desserts) ---------- */
function initMenuFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".menu-card");

  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Mark clicked button as active
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");

      // Show matching cards; hide the rest
      cards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const show = filter === "all" || category === filter;
        card.classList.toggle("hide", !show);
      });
    });
  });
}

/* ---------- 5. Contact form (simple front-end validation) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const success = document.getElementById("form-success");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();

    const name = form.querySelector("#name");
    const email = form.querySelector("#email");
    const message = form.querySelector("#message");

    // Clear old error styles
    [name, email, message].forEach((field) => field.classList.remove("error"));

    let isValid = true;

    // Name must not be empty
    if (!name.value.trim()) {
      name.classList.add("error");
      isValid = false;
    }

    // Basic email check (must contain @ and .)
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    if (!emailOk) {
      email.classList.add("error");
      isValid = false;
    }

    // Message must not be empty
    if (!message.value.trim()) {
      message.classList.add("error");
      isValid = false;
    }

    if (!isValid) return;

    // Demo success: show message and reset the form
    // (Later you can connect this to Formspree, EmailJS, or a backend)
    if (success) {
      success.hidden = false;
    }
    form.reset();

    // Hide success text after a few seconds
    setTimeout(() => {
      if (success) success.hidden = true;
    }, 5000);
  });
}

/* ---------- 6. Scroll reveal animations ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  // If browser does not support IntersectionObserver, show everything
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- 7. Footer copyright year ---------- */
function initCopyrightYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
