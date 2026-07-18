/* =========================================================
   Spice Garden — JavaScript
   Cross-browser + iOS Safari friendly interactivity:
   - Mobile menu (with body scroll lock for iOS)
   - Sticky header on scroll
   - Smooth anchor scrolling (works when CSS smooth fails)
   - Active nav highlighting
   - Menu filters
   - Contact form validation
   - Scroll reveal
   - Copyright year
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  initMobileMenu();
  initStickyHeader();
  initSmoothAnchors();
  initActiveNavOnScroll();
  initMenuFilters();
  initContactForm();
  initScrollReveal();
  initCopyrightYear();
});

/* ---------- Helpers ---------- */

/** Safer scrollY for older browsers / Safari quirks */
function getScrollY() {
  return (
    window.pageYOffset ||
    document.documentElement.scrollTop ||
    document.body.scrollTop ||
    0
  );
}

/** Header height including iOS safe area (for offset scrolling) */
function getHeaderOffset() {
  var header = document.getElementById("header");
  return header ? header.offsetHeight + 8 : 80;
}

/**
 * Smooth scroll to an element.
 * Uses native smooth when available; falls back for older Safari/Firefox.
 */
function smoothScrollTo(targetY) {
  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || typeof window.scrollTo !== "function") {
    window.scrollTo(0, targetY);
    return;
  }

  try {
    window.scrollTo({ top: targetY, behavior: "smooth" });
  } catch (err) {
    // Older browsers that don't accept ScrollToOptions
    window.scrollTo(0, targetY);
  }
}

/* ---------- 1. Mobile navigation (hamburger) + iOS scroll lock ---------- */
function initMobileMenu() {
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");
  var links = document.querySelectorAll(".nav-link");
  var scrollLockY = 0;

  if (!toggle || !menu) return;

  function setMenuOpen(isOpen) {
    menu.classList.toggle("open", isOpen);
    toggle.classList.toggle("active", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

    // iOS Safari: lock body so background doesn't scroll behind the drawer
    if (isOpen) {
      scrollLockY = getScrollY();
      document.body.classList.add("menu-open");
      document.body.style.top = "-" + scrollLockY + "px";
    } else {
      document.body.classList.remove("menu-open");
      document.body.style.top = "";
      window.scrollTo(0, scrollLockY);
    }
  }

  function closeMenu() {
    if (menu.classList.contains("open")) {
      setMenuOpen(false);
    }
  }

  toggle.addEventListener("click", function () {
    setMenuOpen(!menu.classList.contains("open"));
  });

  // Close after tapping a link (phones / tablets)
  Array.prototype.forEach.call(links, function (link) {
    link.addEventListener("click", closeMenu);
  });

  // Escape key (desktop Safari / Chrome / Edge / Firefox)
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  // Close if user rotates device / resizes past mobile breakpoint
  window.addEventListener(
    "resize",
    function () {
      if (window.innerWidth > 680) closeMenu();
    },
    { passive: true }
  );

  window.addEventListener("orientationchange", closeMenu);
}

/* ---------- 2. Sticky header style after scrolling ---------- */
function initStickyHeader() {
  var header = document.getElementById("header");
  if (!header) return;

  var ticking = false;

  function updateHeader() {
    if (getScrollY() > 60) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }

  updateHeader();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- 3. Smooth in-page anchors (Safari-friendly + header offset) ---------- */
function initSmoothAnchors() {
  var anchors = document.querySelectorAll('a[href^="#"]');

  Array.prototype.forEach.call(anchors, function (anchor) {
    anchor.addEventListener("click", function (event) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;

      var target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();

      var top = target.getBoundingClientRect().top + getScrollY() - getHeaderOffset();
      smoothScrollTo(Math.max(0, top));

      // Update URL hash without jumping (modern browsers)
      if (history.pushState) {
        history.pushState(null, "", id);
      }
    });
  });
}

/* ---------- 4. Highlight current section in the navbar ---------- */
function initActiveNavOnScroll() {
  var sections = document.querySelectorAll("section[id]");
  var navLinks = document.querySelectorAll(".nav-link");

  if (!sections.length || !navLinks.length) return;

  var ticking = false;

  function setActiveLink() {
    var scrollPos = getScrollY() + getHeaderOffset() + 20;

    Array.prototype.forEach.call(sections, function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        Array.prototype.forEach.call(navLinks, function (link) {
          var match = link.getAttribute("href") === "#" + id;
          if (match) {
            link.classList.add("active");
          } else {
            link.classList.remove("active");
          }
        });
      }
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(setActiveLink);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  setActiveLink();
}

/* ---------- 5. Menu category filters ---------- */
function initMenuFilters() {
  var buttons = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".menu-card");

  if (!buttons.length || !cards.length) return;

  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener("click", function () {
      Array.prototype.forEach.call(buttons, function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      var filter = btn.getAttribute("data-filter");

      Array.prototype.forEach.call(cards, function (card) {
        var category = card.getAttribute("data-category");
        var show = filter === "all" || category === filter;
        if (show) {
          card.classList.remove("hide");
        } else {
          card.classList.add("hide");
        }
      });
    });
  });
}

/* ---------- 6. Contact form validation ---------- */
function initContactForm() {
  var form = document.getElementById("contact-form");
  var success = document.getElementById("form-success");

  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var name = form.querySelector("#name");
    var email = form.querySelector("#email");
    var message = form.querySelector("#message");
    var fields = [name, email, message];

    Array.prototype.forEach.call(fields, function (field) {
      field.classList.remove("error");
    });

    var isValid = true;

    if (!name.value.replace(/^\s+|\s+$/g, "")) {
      name.classList.add("error");
      isValid = false;
    }

    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.value.replace(/^\s+|\s+$/g, "")
    );
    if (!emailOk) {
      email.classList.add("error");
      isValid = false;
    }

    if (!message.value.replace(/^\s+|\s+$/g, "")) {
      message.classList.add("error");
      isValid = false;
    }

    if (!isValid) {
      // Focus first invalid field — helpful on iOS keyboards
      var firstError = form.querySelector(".error");
      if (firstError && typeof firstError.focus === "function") {
        firstError.focus();
      }
      return;
    }

    if (success) {
      success.hidden = false;
    }
    form.reset();

    window.setTimeout(function () {
      if (success) success.hidden = true;
    }, 5000);
  });
}

/* ---------- 7. Scroll reveal animations ---------- */
function initScrollReveal() {
  var items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(items, function (el) {
      el.classList.add("visible");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      Array.prototype.forEach.call(entries, function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  Array.prototype.forEach.call(items, function (el) {
    observer.observe(el);
  });
}

/* ---------- 8. Footer copyright year ---------- */
function initCopyrightYear() {
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
