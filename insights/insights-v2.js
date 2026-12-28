(function () {
  function sw() { var l = document.querySelectorAll("link[data-la-font]"); for (var i = 0; i < l.length; i++) { if (l[i].rel === "preload") l[i].rel = "stylesheet"; } }
  function it() {
    if (document.querySelector("link[data-la-font-italic]")) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@1,8..60,400&display=swap"; l.setAttribute("data-la-font-italic", ""); document.head.appendChild(l);
  }
  function late() { sw(); (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(it); }
  if (document.readyState === "complete") late(); else window.addEventListener("load", late);
})();
;

(function(){var d=document.documentElement;d.classList.add("la-w3");try{var t=localStorage.getItem("la-theme");if(!t){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-la-theme",t)}catch(e){}})();
;

(function () {
  "use strict";
  function init() {
    var bg = document.querySelector(".la-ins-hero .la-vbg");
    var v = bg && bg.querySelector("video.la-vbg__video");
    if (!v) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var save = navigator.connection && navigator.connection.saveData;
    if (reduce || save) { v.removeAttribute("autoplay"); v.pause(); v.style.display = "none"; return; }
    v.muted = true;
    v.addEventListener("playing", function () { bg.classList.add("is-playing"); });
    var p = v.play && v.play();
    if (p && p.catch) p.catch(function () {});
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else { v.pause(); } });
      }, { threshold: 0.05 }).observe(bg);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
;

window.LA_CONFIG = { logos: { monogram: "https://cdn.jsdelivr.net/gh/weatherfordcapital-pe/la-site-pages@1e52d9b3946ecd3ef20bbaa4f109fd7afed8ad40/assets/brand/la-mark-white-gold.svg" } };
;

(function () {
  "use strict";

  
  var DEFAULTS = {
    logos: {
      monogram: "",     // reverse LA monogram (white + gold): header on dark, footer, closing CTA
      monogramNavy: "https://cdn.jsdelivr.net/gh/weatherfordcapital-pe/la-site-pages@1e52d9b3946ecd3ef20bbaa4f109fd7afed8ad40/assets/brand/la-mark-navy-gold.svg"  // navy LA monogram for light surfaces; optional until supplied
    },
    showProof: false, // Proof section: keep false until approved client results exist
    effects: false    // Gold light interaction layer (la-effects.css). false = brief's restrained spec
  };
  var cfg = window.LA_CONFIG || {};
  var CONFIG = {
    logos: Object.assign({}, DEFAULTS.logos, cfg.logos || {}),
    showProof: typeof cfg.showProof === "boolean" ? cfg.showProof : DEFAULTS.showProof,
    effects: typeof cfg.effects === "boolean" ? cfg.effects : DEFAULTS.effects
  };
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.documentElement;
  var STORAGE_KEY = "la-theme";

  function store(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { return null; }
    return null;
  }

  
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function systemTheme() { return media && media.matches ? "dark" : "light"; }
  function currentTheme() { return root.getAttribute("data-la-theme") || systemTheme(); }

  function syncToggles() {
    var theme = currentTheme();
    var next = theme === "dark" ? "light" : "dark";
    document.querySelectorAll("[data-la-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", "Switch to " + next + " theme");
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-la-theme", theme);
    if (persist) store(STORAGE_KEY, theme);
    syncToggles();
  }

  applyTheme(store(STORAGE_KEY) || currentTheme(), false);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-la-theme-toggle]");
    if (!btn) return;
    applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
  });

  if (media && media.addEventListener) {
    media.addEventListener("change", function () {
      if (!store(STORAGE_KEY)) applyTheme(systemTheme(), false);
    });
  }

  
  function mountLogos() {
    document.querySelectorAll("img[data-la-logo]").forEach(function (img) {
      var url = CONFIG.logos[img.getAttribute("data-la-logo")];
      if (!url) return;
      img.addEventListener("load", function () { img.hidden = false; }, { once: true });
      img.src = url;
    });
    // No navy monogram yet: show the reverse monogram on a navy tile on light surfaces.
    if (!CONFIG.logos.monogramNavy) {
      document.querySelectorAll("[data-la-logo-wrap]").forEach(function (wrap) {
        wrap.classList.add("la-logo--tile");
      });
    }
  }

  
  function initHeader() {
    var header = document.querySelector("[data-la-header]");
    if (!header) return;
    var hero = document.querySelector("[data-la-hero]");

    if (hero) {
      header.classList.add("la-header--overlay");
    } else if (!document.querySelector(".la-header-spacer")) {
      var spacer = document.createElement("div");
      spacer.className = "la-header-spacer";
      spacer.setAttribute("aria-hidden", "true");
      header.insertAdjacentElement("afterend", spacer);
    }

    var ticking = false;
    var pinEl = document.querySelector("[data-la-hero-pin]") || hero;
    function update() {
      var scrolled = window.scrollY > 8;
      // Web3 style: stay on dark glass until the (pinned) hero has fully passed
      if (pinEl && root.classList.contains("la-w3")) {
        scrolled = pinEl.getBoundingClientRect().bottom <= header.offsetHeight + 24;
      }
      header.classList.toggle("is-scrolled", scrolled);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  
  function initDropdowns() {
    var items = document.querySelectorAll("[data-la-dropdown]");
    function closeAll(except) {
      items.forEach(function (item) {
        if (item === except) return;
        item.classList.remove("is-open");
        var t = item.querySelector("[data-la-dropdown-toggle]");
        if (t) t.setAttribute("aria-expanded", "false");
      });
    }
    items.forEach(function (item) {
      var toggle = item.querySelector("[data-la-dropdown-toggle]");
      if (!toggle) return;
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !item.classList.contains("is-open");
        closeAll(item);
        item.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) {
          var first = item.querySelector(".la-dropdown a");
          if (first && e.detail === 0) first.focus(); // keyboard activation
        }
      });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && item.classList.contains("is-open")) {
          closeAll();
          toggle.focus();
        }
      });
      item.addEventListener("focusout", function (e) {
        if (!item.contains(e.relatedTarget)) {
          item.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("[data-la-dropdown]")) closeAll();
    });
  }

  
  function initMobileMenu() {
    var burger = document.querySelector("[data-la-burger]");
    var panel = document.querySelector("[data-la-mobile]");
    var header = document.querySelector("[data-la-header]");
    if (!burger || !panel) return;

    function setOpen(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("la-lock", open);
      if (header) header.classList.toggle("is-menu-open", open);
      if (open) {
        panel.hidden = false;
        window.requestAnimationFrame(function () { panel.classList.add("is-open"); });
      } else {
        panel.classList.remove("is-open");
        panel.hidden = true;
      }
    }

    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        burger.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1120 && burger.getAttribute("aria-expanded") === "true") setOpen(false);
    });

    panel.querySelectorAll("[data-la-sub-toggle]").forEach(function (btn) {
      var sub = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (sub) sub.hidden = !open;
      });
    });
  }

  
  function markCurrent() {
    var path = window.location.pathname.replace(/\/+$/, "") || "/";
    document.querySelectorAll(".la-nav__link, .la-mobile__link").forEach(function (a) {
      var href = (a.getAttribute("href") || "").replace(/\/+$/, "") || "/";
      if (href === "/" ) return;
      if (path === href || path.indexOf(href + "/") === 0) a.setAttribute("aria-current", "page");
    });
  }

  
  function initTracking() {
    document.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("[data-la-track]");
      if (!el) return;
      var payload = {
        event: "la_cta_click",
        la_cta: el.getAttribute("data-la-track"),
        la_page: window.location.pathname
      };
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      laGa4Event("la_cta_click", { la_cta: payload.la_cta, la_page: payload.la_page });
      
      var cta = payload.la_cta || "";
      if (/^(proof_wall_cta_|tier2_modeled_benchmarks_)/.test(cta) || cta === "results_hero_primary") {
        var dest = "";
        try { dest = el.href ? new URL(el.href, window.location.href).pathname + (new URL(el.href, window.location.href).hash || "") : ""; } catch (x) { dest = el.getAttribute("href") || ""; }
        laGa4Event("proof_wall_cta_click", { la_cta: cta, la_page: payload.la_page, link_destination: dest });
      }
    });
  }

  
  function laGa4Event(name, params) {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === "function") { window.gtag("event", name, params || {}); return; }
    window.dataLayer.push(function () { return arguments; }.apply(null, ["event", name, params || {}]));
  }

  
  function initHlLeadTracking() {
    if (window.__laHlLeadTracking) return;
    var ifr = document.getElementById("inline-BRcYtxTQ9Yg0ahmw8mEM");
    if (!ifr) return;
    window.__laHlLeadTracking = true;
    var sent = false;
    window.addEventListener("message", function (e) {
      if (sent) return;
      var ok = false;
      try { ok = /(^|\.)leadconnectorhq\.com$|(^|\.)msgsndr\.com$|(^|\.)monolithic\.marketing$/.test(new URL(e.origin).hostname); } catch (x) { ok = false; }
      if (!ok || e.source !== ifr.contentWindow) return;
      var m = e.data;
      if (typeof m === "string") {
        if (m.charAt(0) !== "[") return;
        try { m = JSON.parse(m); } catch (x) { return; }
      }
      if (!Array.isArray(m) || m[0] !== "set-sticky-contacts" || m[1] !== "_ud" || m[3] !== "U7ttsLZoGzbxz7iGAU8H") return;
      sent = true;
      var p = { form_id: "BRcYtxTQ9Yg0ahmw8mEM", form_name: "LA Lead Intake", lead_source: "hl_intake_iframe", la_page: window.location.pathname };
      laGa4Event("generate_lead", p);
      laGa4Event("form_submit", p);
    });
  }

  
  function initHlSubscribeTracking() {
    if (window.__laHlSubscribeTracking) return;
    window.__laHlSubscribeTracking = true;
    var sent = false;
    window.addEventListener("message", function (e) {
      if (sent) return;
      var ifr = document.getElementById("inline-X8ls71MPffdFXoiQF8ra");
      if (!ifr) return;
      var ok = false;
      try { ok = /(^|\.)leadconnectorhq\.com$|(^|\.)msgsndr\.com$|(^|\.)monolithic\.marketing$/.test(new URL(e.origin).hostname); } catch (x) { ok = false; }
      if (!ok || e.source !== ifr.contentWindow) return;
      var m = e.data;
      if (typeof m === "string") {
        if (m.charAt(0) !== "[") return;
        try { m = JSON.parse(m); } catch (x) { return; }
      }
      if (!Array.isArray(m) || m[0] !== "set-sticky-contacts" || m[1] !== "_ud" || m[3] !== "U7ttsLZoGzbxz7iGAU8H") return;
      sent = true;
      laGa4Event("generate_lead", { form_id: "X8ls71MPffdFXoiQF8ra", la_cta: "insights_subscribe", la_page: window.location.pathname });
    });
  }

  
  function setYear() {
    var y = String(new Date().getFullYear());
    document.querySelectorAll("[data-la-year]").forEach(function (el) {
      if (Number(y) >= 2026) el.textContent = y;
    });
  }

  function pushEvent(name, data) {
    var payload = Object.assign({ event: name, la_page: window.location.pathname }, data);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    if (typeof window.gtag === "function") window.gtag("event", name, data);
  }

  
  function initBooking() {
    var target = document.getElementById("book");
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-la-booking-link]");
      if (!a) return;
      pushEvent("la_book_click", { la_cta: a.getAttribute("data-la-track") || "" });
      if (!target) return; // other pages: open the booking calendar itself
      e.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    });
  }

  
  function formatCardDates() {
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.querySelectorAll(".blog-publish-date").forEach(function (el) {
      var t = el.textContent || "";
      var m = t.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
      if (!m) return;
      var d = Number(m[1]), mo = Number(m[2]);
      if (mo > 12 && d <= 12) { var x = d; d = mo; mo = x; }
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return;
      el.textContent = t.replace(m[0], months[mo - 1] + " " + d + ", " + m[3]);
    });
  }
  function watchCardDates() {
    formatCardDates();
    if (!window.MutationObserver) return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; formatCardDates(); }, 50);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    mountLogos();
    initHeader();
    initDropdowns();
    initMobileMenu();
    markCurrent();
    initBooking();
    initTracking();
    initHlLeadTracking();
    initHlSubscribeTracking();
    setYear();
    syncToggles();
    watchCardDates();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
;

(function(){
  if (window.__laMasterHeaderWired) return;
  window.__laMasterHeaderWired = true;
  function wire() {
    // 1. Mobile drawer (data-la-drawer-open / data-la-drawer-close)
    var openBtn = document.querySelector("[data-la-drawer-open]");
    var drawer = document.getElementById("la-mobile-drawer");
    var closeBtn = document.querySelector("[data-la-drawer-close]");
    if (openBtn && drawer) {
      if (drawer.parentNode !== document.body) {
        drawer.classList.add("la-root");
        document.body.appendChild(drawer);
      }
      function setDrawer(open) {
        drawer.hidden = !open;
        openBtn.setAttribute("aria-expanded", open ? "true" : "false");
        document.documentElement.style.overflow = open ? "hidden" : "";
        if (open && closeBtn) closeBtn.focus();
      }
      openBtn.addEventListener("click", function() { setDrawer(drawer.hidden); });
      if (closeBtn) closeBtn.addEventListener("click", function() { setDrawer(false); openBtn.focus(); });
      drawer.querySelectorAll("[data-la-drawer-link]").forEach(function(a) {
        a.addEventListener("click", function() { setDrawer(false); });
      });
      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && !drawer.hidden) { setDrawer(false); openBtn.focus(); }
      });
    }
    // 2. Desktop dropdown carets (data-la-dropdown / data-la-dropdown-toggle -> data-open="true")
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-la-dropdown]"));
    function closeAll(except) {
      items.forEach(function(it) {
        if (it === except) return;
        it.removeAttribute("data-open");
        var b = it.querySelector("[data-la-dropdown-toggle]");
        if (b) b.setAttribute("aria-expanded", "false");
      });
    }
    items.forEach(function(it) {
      var btn = it.querySelector("[data-la-dropdown-toggle]");
      if (!btn) return;
      btn.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopPropagation();
        var isOpen = it.getAttribute("data-open") === "true";
        closeAll(it);
        if (isOpen) {
          it.removeAttribute("data-open");
          btn.setAttribute("aria-expanded", "false");
        } else {
          it.setAttribute("data-open", "true");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    document.addEventListener("click", function(e) {
      if (!e.target || !e.target.closest || !e.target.closest("[data-la-dropdown]")) closeAll(null);
    });
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape") closeAll(null);
    });
    // 3. Footer year + theme toggle fallback
    var y = String(new Date().getFullYear());
    document.querySelectorAll("[data-la-year]").forEach(function(el) { el.textContent = y; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
