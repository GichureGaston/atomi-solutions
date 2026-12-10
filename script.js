/* Atomi marketing site interactions
   - Mobile menu
   - WhatsApp link wiring (set data-whatsapp-number on #whatsapp-fab)
   - Receipt modal
   - Pricing toggle
   - Demo form (mailto/WhatsApp fallback, no backend required)
*/
(function () {
  "use strict";

  var WA_PLACEHOLDER = "WHATSAPP_NUMBER";

  function getWhatsAppNumber() {
    var fab = document.getElementById("whatsapp-fab");
    var num = fab && fab.getAttribute("data-whatsapp-number");
    if (!num) return "";
    num = String(num).replace(/[^\d]/g, "");
    if (!num || num === WA_PLACEHOLDER || num.indexOf("WHATSAPP") !== -1) return "";
    return num;
  }

  function waUrl(message) {
    var num = getWhatsAppNumber();
    var text = message ? "?text=" + encodeURIComponent(message) : "";
    if (!num) return "";
    return "https://wa.me/" + num + text;
  }

  function wireWhatsAppLinks() {
    var num = getWhatsAppNumber();
    var fab = document.getElementById("whatsapp-fab");
    var textLink = document.getElementById("whatsapp-text-link");
    var defaultMsg = "Hi Atomi, I'd like to learn more about the POS for my business.";

    function setLink(el, context) {
      if (!el) return;
      var msg = defaultMsg;
      if (context) msg = "Hi Atomi, I'd like to learn more about Atomi POS. (" + context + ")";
      var url = waUrl(msg);
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        // No number configured: keep as in-page contact link.
        if (el.id === "whatsapp-fab") {
          el.setAttribute("href", "#demo");
          el.setAttribute("aria-label", "Book a demo (WhatsApp number not configured)");
          el.setAttribute("title", "Book a demo");
        }
      }
    }

    setLink(fab, "Website enquiry");
    setLink(textLink, "Demo request");

    // Any element with data-wa-context
    var contextLinks = document.querySelectorAll("[data-wa-context]");
    Array.prototype.forEach.call(contextLinks, function (el) {
      if (el.id === "whatsapp-fab" || el.id === "whatsapp-text-link") return;
      var ctx = el.getAttribute("data-wa-context") || "Website enquiry";
      var url = waUrl("Hi Atomi, I'd like to learn more about Atomi POS. (" + ctx + ")");
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", "#demo");
      }
    });
  }

  /* Mobile menu */
  (function mobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!open);
    });

    menu.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) setOpen(false);
    });
  })();

  /* Receipt modal */
  (function receiptModal() {
    var openBtn = document.getElementById("receipt-open");
    var modal = document.getElementById("receipt-modal");
    var closeBtn = document.getElementById("receipt-close");
    var closeBtn2 = document.getElementById("receipt-close-2");
    var backdrop = document.getElementById("receipt-backdrop");
    if (!openBtn || !modal) return;

    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      (closeBtn || modal).focus();
    }
    function close() {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
      modal.removeAttribute("open-print");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (closeBtn2) closeBtn2.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (!modal.hidden && e.key === "Escape") close();
    });

    // For print styling hook
    window.addEventListener("beforeprint", function () {
      if (!modal.hidden) modal.setAttribute("open-print", "");
    });
    window.addEventListener("afterprint", function () {
      modal.removeAttribute("open-print");
    });
  })();

  /* Pricing toggle */
  (function pricingToggle() {
    var options = document.querySelectorAll(".billing-option[data-billing]");
    var valueEl = document.querySelector("[data-monthly][data-yearly].price-value");
    var periodEl = document.querySelector("[data-monthly][data-yearly].price-period");
    if (!options.length || !valueEl || !periodEl) return;

    function setBilling(mode) {
      Array.prototype.forEach.call(options, function (btn) {
        var active = btn.getAttribute("data-billing") === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
      });
      valueEl.textContent = valueEl.getAttribute("data-" + mode);
      periodEl.textContent = periodEl.getAttribute("data-" + mode);
    }

    Array.prototype.forEach.call(options, function (btn) {
      btn.addEventListener("click", function () {
        setBilling(btn.getAttribute("data-billing"));
      });
    });
  })();

  /* Demo form */
  (function demoForm() {
    var form = document.getElementById("demo-form");
    var errorEl = document.getElementById("form-error");
    var success = document.getElementById("form-success");
    var successText = document.getElementById("form-success-text");
    var resetBtn = document.getElementById("form-reset");
    if (!form) return;

    function showError(msg) {
      if (errorEl) errorEl.textContent = msg || "";
    }

    function value(name) {
      var el = form.elements[name];
      return el ? String(el.value || "").trim() : "";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showError("");

      // Honeypot
      if (value("company_website")) {
        form.hidden = true;
        if (success) success.hidden = false;
        return;
      }

      var name = value("name");
      var business = value("business");
      var type = value("business_type");
      var country = value("country");
      var phone = value("phone");
      var email = value("email");
      var preferred = value("preferred_contact");

      if (!name || !business || !type || !country) {
        showError("Please fill in your name, business, business type and country.");
        return;
      }
      if (!phone && !email) {
        showError("Please add a phone number or email address so we can reach you.");
        return;
      }

      var subject = "Atomi demo request — " + business;
      var body = [
        "Name: " + name,
        "Business: " + business,
        "Business type: " + type,
        "Country: " + country,
        "Phone: " + (phone || "-"),
        "Email: " + (email || "-"),
        "Preferred contact: " + (preferred || "-"),
        "",
        "Sent from atomisolutions.com demo form"
      ].join("\n");

      var waNum = getWhatsAppNumber();
      var mailto = "mailto:atomisolutionssupport@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var wa = waUrl(body);

      var opened = false;
      if (preferred === "WhatsApp" && wa) {
        window.open(wa, "_blank", "noopener");
        opened = true;
      } else if (preferred === "Email" || !wa) {
        window.location.href = mailto;
        opened = true;
      } else if (wa) {
        window.open(wa, "_blank", "noopener");
        opened = true;
      } else {
        window.location.href = mailto;
        opened = true;
      }

      form.hidden = true;
      if (success) {
        success.hidden = false;
        if (successText) {
          if (waNum) {
            successText.textContent = "Your enquiry is ready. We opened your chosen contact channel with the details prefilled. If it didn't open, email atomisolutionssupport@gmail.com or use the WhatsApp button.";
          } else {
            successText.textContent = "Your enquiry is ready in your email app. If it didn't open, email atomisolutionssupport@gmail.com directly.";
          }
        }
        success.focus();
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        showError("");
        form.hidden = false;
        if (success) success.hidden = true;
      });
    }
  })();

  wireWhatsAppLinks();
})();

  /* Cookie consent (GDPR-style). No analytics are loaded before consent. */
  (function cookieConsent() {
    var KEY = "atomi_cookie_consent_v1";
    try {
      if (localStorage.getItem(KEY)) return;
    } catch (e) { /* ignore */ }

    var banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML =
      '<p>We use essential storage for this site to work. Analytics cookies, if enabled, load only after you accept. See our <a class="text-link" href="' +
      (location.pathname.indexOf('/trades/') !== -1 ? '../privacy.html' : 'privacy.html') +
      '" data-draft="Privacy Policy draft — coming soon">Privacy Policy</a>.</p>' +
      '<div class="cookie-actions">' +
      '<button class="btn btn-secondary btn-sm" type="button" id="cookie-reject">Essential only</button>' +
      '<button class="btn btn-primary btn-sm" type="button" id="cookie-accept">Accept analytics</button>' +
      '</div>';
    document.body.appendChild(banner);

    function set(val) {
      try { localStorage.setItem(KEY, val); } catch (e) {}
      banner.remove();
      if (val === "accepted") {
        // Place analytics loader here (only after consent).
        // Example: load GA4/Plausible script dynamically.
      }
    }
    banner.querySelector("#cookie-accept").addEventListener("click", function () { set("accepted"); });
    banner.querySelector("#cookie-reject").addEventListener("click", function () { set("essential"); });
  })();

  /* Theme toggle */
  (function themeToggle() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function current() {
      return document.documentElement.getAttribute("data-theme") || "light";
    }
    function apply(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      var dark = theme === "dark";
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
      try { localStorage.setItem("atomi-theme", theme); } catch (e) {}
    }
    apply(current());
    btn.addEventListener("click", function () {
      apply(current() === "dark" ? "light" : "dark");
    });
  })();

  /* Draft links: prevent navigation and show notice */
  (function draftLinks() {
    var toast = document.createElement("div");
    toast.className = "draft-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
    var timer;
    function show(msg) {
      toast.textContent = msg || "This page is a draft and will be available soon.";
      toast.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-draft]");
      if (!a) return;
      e.preventDefault();
      show(a.getAttribute("data-draft"));
    });
  })();

  /* Antigravity particle background (subtle, gravitates toward cursor) */
  (function antigravity() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    var canvas = document.createElement("canvas");
    canvas.id = "ag-field";
    canvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0, h = 0, dpr = 1, particles = [];
    var mouse = { x: -9999, y: -9999, active: false };
    var max = 72;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function rand(min, maxv) { return Math.random() * (maxv - min) + min; }

    function make() {
      return {
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.25, 0.25),
        vy: rand(-0.25, 0.25),
        r: rand(1.2, 2.8),
        base: rand(0.18, 0.42)
      };
    }

    function init() {
      resize();
      particles = [];
      var count = Math.min(max, Math.floor((w * h) / 18000));
      for (var i = 0; i < count; i++) particles.push(make());
    }

    function step() {
      ctx.clearRect(0, 0, w, h);
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var dot = dark ? "160,220,205" : "15,143,122";
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        // gentle drift
        p.vx += rand(-0.01, 0.01);
        p.vy += rand(-0.01, 0.01);

        // gravitate toward cursor
        if (mouse.active) {
          var dx = mouse.x - p.x;
          var dy = mouse.y - p.y;
          var dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var pull = Math.min(0.22, 60 / (dist * dist + 120)); // antigravity pull
          p.vx += dx / dist * pull;
          p.vy += dy / dist * pull;
          // slight orbital swirl
          p.vx += -dy / dist * pull * 0.12;
          p.vy += dx / dist * pull * 0.12;
        }

        // damping
        p.vx *= 0.985;
        p.vy *= 0.985;

        // speed cap (higher to allow click blast, damping brings it back)
        var speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        var cap = 10;
        if (speed > cap) { p.vx = p.vx / speed * cap; p.vy = p.vy / speed * cap; }

        p.x += p.vx;
        p.y += p.vy;

        // wrap
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        // draw
        var alpha = p.base;
        if (mouse.active) {
          var dx2 = mouse.x - p.x, dy2 = mouse.y - p.y;
          var d2 = Math.sqrt(dx2*dx2 + dy2*dy2);
          if (d2 < 180) alpha = Math.min(0.75, p.base + (180 - d2) / 420);
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + dot + "," + alpha.toFixed(3) + ")";
        ctx.fill();
      }
      requestAnimationFrame(step);
    }

    function blast(x, y) {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var dx = p.x - x;
        var dy = p.y - y;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var force = Math.max(0, (260 - dist)) / 260;
        if (force > 0) {
          var power = force * rand(8, 14);
          p.vx += (dx / dist) * power;
          p.vy += (dy / dist) * power;
        } else {
          // small nudge for distant particles
          p.vx += rand(-0.4, 0.4);
          p.vy += rand(-0.4, 0.4);
        }
      }
    }

    window.addEventListener("mousemove", function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    });
    window.addEventListener("mouseleave", function () { mouse.active = false; });
    window.addEventListener("click", function (e) {
      blast(e.clientX, e.clientY);
    });
    window.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches[0]) { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; mouse.active = true; }
    }, { passive: true });
    window.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches[0]) { blast(e.touches[0].clientX, e.touches[0].clientY); }
    }, { passive: true });
    window.addEventListener("touchend", function () { mouse.active = false; });
    window.addEventListener("resize", function () { resize(); });

    init();
    requestAnimationFrame(step);
  })();
