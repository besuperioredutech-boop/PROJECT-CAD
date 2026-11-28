(function () {
  "use strict";

  // 1. Resilient local image path fallback (handles Vite /assets/... and direct file:// public/assets/...)
  var images = document.querySelectorAll("img[data-fallback-src]");
  images.forEach(function (img) {
    img.addEventListener("error", function handleImgError() {
      var fallback = img.getAttribute("data-fallback-src");
      if (fallback && img.getAttribute("src") !== fallback) {
        img.setAttribute("src", fallback);
      } else {
        img.style.display = "none";
      }
    });
  });

  // 2. Dynamic copyright year
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Whole-website Scroll-Down Animations, Scroll Progress Bar, Grid Parallax & Active Nav Highlight
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealElements = document.querySelectorAll("[data-reveal]");

  if (!prefersReducedMotion && "IntersectionObserver" in window && revealElements.length > 0) {
    document.documentElement.classList.add("scroll-anim-ready");

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = parseInt(el.getAttribute("data-reveal-delay") || "0", 10);
          if (delay > 0) {
            el.style.transitionDelay = delay + "ms";
          }
          el.classList.add("is-visible");
          observer.unobserve(el);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Scroll progress bar + subtle CAD coordinate grid parallax + active nav section tracking
  var progressBar = document.getElementById("scroll-progress");
  var cadGrid = document.querySelector(".cad-grid-bg");
  var navLinks = document.querySelectorAll(".site-nav .nav-link");
  var trackedSections = ["work", "about", "contact"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  var ticking = false;

  function updateOnScroll() {
    ticking = false;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (cadGrid && !prefersReducedMotion) {
      var drift = Math.min(48, scrollY * 0.04);
      cadGrid.style.transform = "translate3d(0, " + (-drift).toFixed(2) + "px, 0)";
    }

    if (trackedSections.length > 0 && navLinks.length > 0) {
      var currentId = "";
      var triggerY = scrollY + window.innerHeight * 0.35;
      trackedSections.forEach(function (section) {
        if (section.offsetTop <= triggerY) {
          currentId = section.id;
        }
      });

      navLinks.forEach(function (link) {
        var href = link.getAttribute("href");
        link.classList.toggle("is-active", href === "#" + currentId);
      });
    }
  }

  function requestScrollTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener("scroll", requestScrollTick, { passive: true });
  window.addEventListener("resize", requestScrollTick, { passive: true });
  updateOnScroll();

  // 4. Mobile navigation drawer toggle
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");
  if (menuToggle && mobileDrawer) {
    var closeDrawer = function () {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    };

    menuToggle.addEventListener("click", function () {
      var isOpen = !mobileDrawer.hidden;
      if (isOpen) {
        closeDrawer();
      } else {
        mobileDrawer.hidden = false;
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Close navigation menu");
      }
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
  }

  // 5. Selected Work interactive tabs
  var tabButtons = document.querySelectorAll(".tab-btn[data-tab]");
  var tabPanels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-tab");

      tabButtons.forEach(function (item) {
        var active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      tabPanels.forEach(function (panel) {
        var match = panel.id === "panel-" + target;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  // 6. Fullscreen Lightbox for Mazar-e-Quaid CAD drawing
  var lightbox = document.getElementById("project-lightbox");
  var openBtns = [
    document.getElementById("open-lightbox-btn"),
    document.getElementById("open-lightbox-btn-alt")
  ];
  var closeBtn = document.getElementById("close-lightbox-btn");
  var backdrop = document.getElementById("lightbox-backdrop");
  var lastFocusedEl = null;

  function openLightbox() {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  openBtns.forEach(function (btn) {
    if (btn) btn.addEventListener("click", openLightbox);
  });
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (backdrop) backdrop.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // 7. Copy email button
  var copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      var email = copyEmailBtn.getAttribute("data-copy") || "besuperioredutech@gmail.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            copyEmailBtn.textContent = "Copied";
            setTimeout(function () {
              copyEmailBtn.textContent = "Copy";
            }, 2000);
          },
          function () {
            copyEmailBtn.textContent = email;
          }
        );
      }
    });
  }

  // 8. Contact form validation & mailto handoff to besuperioredutech@gmail.com
  var contactForm = document.getElementById("contact-form");
  var formFeedback = document.getElementById("form-feedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameInput = document.getElementById("sender-name");
      var emailInput = document.getElementById("sender-email");
      var roleInput = document.getElementById("project-role");
      var messageInput = document.getElementById("project-message");

      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var role = roleInput ? roleInput.value : "Client";
      var message = messageInput ? messageInput.value.trim() : "";

      if (!name || !email || !message) {
        formFeedback.textContent = "Please fill in your name, email address, and project details.";
        formFeedback.className = "form-feedback is-error";
        formFeedback.hidden = false;
        return;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        formFeedback.textContent = "Please enter a valid email address so Abdullah can reply to you.";
        formFeedback.className = "form-feedback is-error";
        formFeedback.hidden = false;
        return;
      }

      var subject = encodeURIComponent("3D AutoCAD Project Inquiry from " + name + " (" + role + ")");
      var body = encodeURIComponent(
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Role: " + role + "\n\n" +
        "Project Details:\n" + message
      );

      var mailtoUrl = "mailto:besuperioredutech@gmail.com?subject=" + subject + "&body=" + body;

      formFeedback.textContent =
        "Inquiry prepared for besuperioredutech@gmail.com. Your email client should open now — or email Abdullah directly if popups are blocked.";
      formFeedback.className = "form-feedback is-success";
      formFeedback.hidden = false;

      window.location.href = mailtoUrl;
      contactForm.reset();
    });
  }
})();
