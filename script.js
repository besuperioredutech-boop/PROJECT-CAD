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

  // 2b. Dark / Light Theme Toggle & Persistence
  var THEME_STORAGE_KEY = "abdullah-cad-theme";
  var themeToggleBtn = document.getElementById("theme-toggle");
  var themeToggleLabel = document.getElementById("theme-toggle-label");
  var mobileThemeToggleBtn = document.getElementById("mobile-theme-toggle");

  function applyTheme(theme) {
    var nextTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (e) {}

    var isLight = nextTheme === "light";

    if (themeToggleBtn) {
      var sunIcon = themeToggleBtn.querySelector(".theme-icon-sun");
      var moonIcon = themeToggleBtn.querySelector(".theme-icon-moon");
      themeToggleBtn.setAttribute("aria-pressed", isLight ? "true" : "false");
      themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
      if (sunIcon) sunIcon.hidden = isLight;
      if (moonIcon) moonIcon.hidden = !isLight;
    }

    if (themeToggleLabel) {
      themeToggleLabel.textContent = isLight ? "Dark" : "Light";
    }

    if (mobileThemeToggleBtn) {
      mobileThemeToggleBtn.textContent = isLight
        ? "Switch to Dark Mode"
        : "Switch to Light Mode";
    }
  }

  var initialTheme = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(initialTheme);

  function toggleTheme() {
    var current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "light" ? "dark" : "light");
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
  }
  if (mobileThemeToggleBtn) {
    mobileThemeToggleBtn.addEventListener("click", toggleTheme);
  }

  // 3. Motion Preferences & Hero Entrance Trigger
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add("hero-anim-ready");
  }

  // 3b. Hero Studio Reel Video Fallback, Reduced Motion & Audio Toggle
  var heroVideo = document.getElementById("hero-reel-video");
  var videoAudioToggle = document.getElementById("video-audio-toggle");
  var videoAudioLabel = document.getElementById("video-audio-label");

  if (heroVideo) {
    var videoFallback = heroVideo.getAttribute("data-fallback-src");
    var videoSource = heroVideo.querySelector("source");
    if (videoSource && videoFallback) {
      videoSource.addEventListener("error", function () {
        if (videoSource.getAttribute("src") !== videoFallback) {
          videoSource.setAttribute("src", videoFallback);
          heroVideo.load();
        }
      });
    }

    if (prefersReducedMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    }

    if (videoAudioToggle) {
      var mutedIcon = videoAudioToggle.querySelector(".icon-muted");
      var unmutedIcon = videoAudioToggle.querySelector(".icon-unmuted");

      videoAudioToggle.addEventListener("click", function () {
        var willUnmute = heroVideo.muted;
        heroVideo.muted = !willUnmute;
        if (heroVideo.paused) {
          heroVideo.play().catch(function () {});
        }
        videoAudioToggle.setAttribute("aria-pressed", willUnmute ? "true" : "false");
        videoAudioToggle.setAttribute(
          "aria-label",
          willUnmute ? "Mute studio reel audio" : "Unmute studio reel audio"
        );
        if (videoAudioLabel) {
          videoAudioLabel.textContent = willUnmute ? "Mute" : "Sound On";
        }
        if (mutedIcon) mutedIcon.hidden = willUnmute;
        if (unmutedIcon) unmutedIcon.hidden = !willUnmute;
      });
    }
  }

  // 4. IntersectionObserver for Staggered Element Reveals inside Sections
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
        threshold: 0.1,
        rootMargin: "0px 0px -36px 0px"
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

  // 5. Scroll-Driven Curtain Deck, Pinned Portrait Backdrop Scrub, Progress & Nav Highlight
  var rootStyle = document.documentElement.style;
  var siteHeader = document.getElementById("top");
  var progressBar = document.getElementById("scroll-progress");
  var cadGrid = document.querySelector(".cad-grid-bg");
  var curtainSections = document.querySelectorAll("[data-curtain]");
  var navLinks = document.querySelectorAll(".site-nav .nav-link");
  var trackedSections = ["work", "about", "contact"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  var ticking = false;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function updateOnScroll() {
    ticking = false;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var winH = window.innerHeight || 800;
    var docHeight = document.documentElement.scrollHeight - winH;
    var ratio = docHeight > 0 ? clamp(scrollY / docHeight, 0, 1) : 0;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (!prefersReducedMotion) {
      // Subtle CAD grid parallax
      if (cadGrid) {
        var drift = Math.min(56, scrollY * 0.045);
        cadGrid.style.transform = "translate3d(0, " + (-drift).toFixed(2) + "px, 0)";
      }

      // Pinned Studio Video Backdrop Scrub:
      // Crystal clear at Hero (0), soft blur + dim while reading cards, gentle lift near Footer
      var heroExitP = clamp(scrollY / (winH * 0.75), 0, 1);
      var footerEase = ratio > 0.86 ? clamp((ratio - 0.86) / 0.14, 0, 1) : 0;

      var blurPx = heroExitP * 11 * (1 - footerEase * 0.55);
      var dimOpacity = 0.16 + heroExitP * 0.66 - footerEase * 0.24;
      var stageScale = 1 + heroExitP * 0.055 - footerEase * 0.025;
      var stageShiftY = -heroExitP * 14;

      rootStyle.setProperty("--stage-blur", blurPx.toFixed(2) + "px");
      rootStyle.setProperty("--stage-dim", dimOpacity.toFixed(3));
      rootStyle.setProperty("--stage-scale", stageScale.toFixed(4));
      rootStyle.setProperty("--stage-shift-y", stageShiftY.toFixed(2) + "px");

      // Stacked Frosted Curtain Section Motion
      curtainSections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        // Progress from just below viewport (winH) up to settled reading zone (winH * 0.25)
        if (rect.top > winH) {
          section.style.transform = "translate3d(0, 34px, 0) scale(0.96)";
          section.style.opacity = "0.75";
        } else if (rect.top > winH * 0.22) {
          var enterP = clamp(1 - (rect.top - winH * 0.22) / (winH * 0.78), 0, 1);
          var eased = 1 - Math.pow(1 - enterP, 3);
          var y = (1 - eased) * 34;
          var s = 0.96 + eased * 0.04;
          var op = 0.75 + eased * 0.25;
          section.style.transform =
            "translate3d(0, " + y.toFixed(2) + "px, 0) scale(" + s.toFixed(4) + ")";
          section.style.opacity = op.toFixed(3);
        } else {
          // Resting cleanly in identity transform so embedded 3D iframe stays crisp
          section.style.transform = "none";
          section.style.opacity = "1";
        }
      });
    }

    // Active nav section tracking
    if (trackedSections.length > 0 && navLinks.length > 0) {
      var currentId = "";
      var triggerY = scrollY + winH * 0.35;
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

  // 6. Desktop Subtle Pointer Parallax on Portrait Stage & Spotlight Hover on Cards
  var hasFinePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (!prefersReducedMotion && hasFinePointer) {
    var mouseTicking = false;
    var targetMouseX = 0;
    var targetMouseY = 0;

    window.addEventListener(
      "pointermove",
      function (event) {
        var normX = event.clientX / (window.innerWidth || 1) - 0.5;
        var normY = event.clientY / (window.innerHeight || 1) - 0.5;
        targetMouseX = normX * -14;
        targetMouseY = normY * -10;

        if (!mouseTicking) {
          mouseTicking = true;
          window.requestAnimationFrame(function () {
            mouseTicking = false;
            rootStyle.setProperty("--mouse-x", targetMouseX.toFixed(2) + "px");
            rootStyle.setProperty("--mouse-y", targetMouseY.toFixed(2) + "px");
          });
        }
      },
      { passive: true }
    );

    var spotlightCards = document.querySelectorAll(".spotlight-card");
    spotlightCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;
        card.style.setProperty("--spot-x", x.toFixed(1) + "px");
        card.style.setProperty("--spot-y", y.toFixed(1) + "px");
      });
    });

    // Interactive Desktop Screen Cursor (Working Magnifying Glass -> Animated Arrow on Buttons)
    var cursorAura = document.getElementById("cursor-aura");
    var cursorRing = document.getElementById("cursor-ring");

    if (cursorAura && cursorRing) {
      document.documentElement.classList.add("has-custom-cursor");

      var targetCursorX = -200;
      var targetCursorY = -200;
      var auraX = -200;
      var auraY = -200;
      var ringX = -200;
      var ringY = -200;
      var cursorVisible = false;
      var cursorRafId = 0;

      var buttonSelector =
        "button, .btn, .nav-link, .theme-toggle-btn, .tab-btn, .copy-btn, .menu-toggle, .lightbox-close, a";
      var inspectSelector =
        ".project-visual-card, .viewer-card, .hero-dock-item, .capability-card";

      function tickCursor() {
        cursorRafId = 0;
        if (!cursorVisible) return;

        auraX += (targetCursorX - auraX) * 0.11;
        auraY += (targetCursorY - auraY) * 0.11;
        ringX += (targetCursorX - ringX) * 0.68;
        ringY += (targetCursorY - ringY) * 0.68;

        cursorAura.style.transform =
          "translate3d(" + auraX.toFixed(1) + "px, " + auraY.toFixed(1) + "px, 0)";
        cursorRing.style.transform =
          "translate3d(" + ringX.toFixed(1) + "px, " + ringY.toFixed(1) + "px, 0)";

        var remaining =
          Math.abs(targetCursorX - auraX) +
          Math.abs(targetCursorY - auraY) +
          Math.abs(targetCursorX - ringX) +
          Math.abs(targetCursorY - ringY);

        if (remaining > 0.2) {
          cursorRafId = window.requestAnimationFrame(tickCursor);
        }
      }

      function scheduleCursorTick() {
        if (!cursorRafId && cursorVisible) {
          cursorRafId = window.requestAnimationFrame(tickCursor);
        }
      }

      function showCursorAt(x, y) {
        targetCursorX = x;
        targetCursorY = y;
        if (!cursorVisible) {
          auraX = x;
          auraY = y;
          ringX = x;
          ringY = y;
          cursorVisible = true;
          document.documentElement.classList.add("has-custom-cursor");
          cursorAura.classList.add("is-visible");
          cursorRing.classList.add("is-visible");
        }
        scheduleCursorTick();
      }

      function hideCursor() {
        cursorVisible = false;
        cursorAura.classList.remove("is-visible");
        cursorRing.classList.remove("is-visible", "is-button", "is-inspect", "is-pressed");
      }

      window.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType === "touch") return;
          showCursorAt(event.clientX, event.clientY);

          var target = event.target;
          var hasClosest = target && typeof target.closest === "function";
          var isButton = hasClosest && Boolean(target.closest(buttonSelector));
          var isInspect = !isButton && hasClosest && Boolean(target.closest(inspectSelector));

          cursorRing.classList.toggle("is-button", isButton);
          cursorRing.classList.toggle("is-inspect", isInspect);
        },
        { passive: true }
      );

      window.addEventListener(
        "pointerdown",
        function (event) {
          if (event.pointerType === "touch") return;
          showCursorAt(event.clientX, event.clientY);
          cursorRing.classList.add("is-pressed");

          var pulse = document.createElement("span");
          pulse.className = "cursor-pulse";
          pulse.style.left = event.clientX + "px";
          pulse.style.top = event.clientY + "px";
          document.body.appendChild(pulse);

          var removePulse = function () {
            if (pulse.parentNode) pulse.parentNode.removeChild(pulse);
          };
          pulse.addEventListener("animationend", removePulse, { once: true });
          window.setTimeout(removePulse, 620);
        },
        { passive: true }
      );

      window.addEventListener(
        "pointerup",
        function () {
          cursorRing.classList.remove("is-pressed");
        },
        { passive: true }
      );

      document.documentElement.addEventListener("mouseleave", hideCursor);
      window.addEventListener("blur", hideCursor);

      // Hand off cleanly to native cursor inside embedded 3D iframe
      document.querySelectorAll("iframe").forEach(function (frame) {
        frame.addEventListener("mouseenter", function () {
          hideCursor();
          document.documentElement.classList.remove("has-custom-cursor");
        });
      });
    }

    // 3D Transparent Glass Buttons & Nav Links: Pointer Tilt, Magnetic Pull & Specular Hotspot
    var glassButtons = document.querySelectorAll(".btn, .theme-toggle-btn, .nav-link");
    glassButtons.forEach(function (btn) {
      btn.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        var rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;
        var nx = (x / rect.width - 0.5) * 2;
        var ny = (y / rect.height - 0.5) * 2;

        btn.style.setProperty("--btn-mx", x.toFixed(1) + "px");
        btn.style.setProperty("--btn-my", y.toFixed(1) + "px");
        btn.style.transform =
          "perspective(520px) rotateX(" +
          (-ny * 8).toFixed(2) +
          "deg) rotateY(" +
          (nx * 10).toFixed(2) +
          "deg) translate3d(" +
          (nx * 4).toFixed(2) +
          "px, " +
          (ny * 3 - 2).toFixed(2) +
          "px, 0)";
      });

      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });

    // 3D Transparent Glass Cards (Hero Dock & Capability Cards): Subtle Perspective Tilt
    var glassCards = document.querySelectorAll(".hero-dock-item, .capability-card");
    glassCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;
        var nx = (x / rect.width - 0.5) * 2;
        var ny = (y / rect.height - 0.5) * 2;

        card.style.transform =
          "perspective(820px) rotateX(" +
          (-ny * 4.5).toFixed(2) +
          "deg) rotateY(" +
          (nx * 5).toFixed(2) +
          "deg) translate3d(0, -5px, 0)";
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  // Transparent 3D Glass Button Click Ripple (works across pointer + keyboard)
  if (!prefersReducedMotion) {
    document.querySelectorAll(".btn, .theme-toggle-btn, .nav-link").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        var rect = btn.getBoundingClientRect();
        var isKeyboard = event.clientX === 0 && event.clientY === 0;
        var x = isKeyboard ? rect.width / 2 : event.clientX - rect.left;
        var y = isKeyboard ? rect.height / 2 : event.clientY - rect.top;

        var ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.style.left = x.toFixed(1) + "px";
        ripple.style.top = y.toFixed(1) + "px";
        btn.appendChild(ripple);

        var cleanupRipple = function () {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        };
        ripple.addEventListener("animationend", cleanupRipple, { once: true });
        window.setTimeout(cleanupRipple, 650);
      });
    });
  }

  // 7. Mobile navigation drawer toggle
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

  // 8. Selected Work interactive tabs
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

  // 9. Fullscreen Lightbox for Mazar-e-Quaid CAD drawing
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

  // 10. Copy email button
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

  // 11. Contact form validation & mailto handoff to besuperioredutech@gmail.com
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
