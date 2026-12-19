/* L&A Blog Post template behavior (/post/...). Marks the FAQ block and the in-article assessment link so insights-post.css can style them. Loaded deferred from the post top Custom Code. */
(function () {
  function norm(t) { return (t || "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function markFaq(root) {
    var kids = Array.prototype.slice.call(root.children);
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el.tagName !== "H2" || !/^(frequently asked questions|faqs?|common questions)\??$/.test(norm(el.textContent))) continue;
      el.classList.add("la-post-faq-title");
      var first = true, last = null;
      for (var k = i + 1; k < kids.length; k++) {
        var n = kids[k];
        if (/^H[12]$/.test(n.tagName)) break;
        n.classList.add("la-post-faq-item");
        if (n.tagName === "H3" || n.tagName === "H4") { n.classList.add("la-post-faq-q"); if (first) { n.classList.add("la-post-faq-first"); first = false; } }
        last = n;
      }
      if (last) last.classList.add("la-post-faq-last");
    }
  }
  function markCta(root) {
    var links = root.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], href = a.getAttribute("href") || "", text = norm(a.textContent);
      if (a.closest && a.closest(".la-root")) continue;
      if (/estimate/i.test(href) || /complimentary assessment|estimate my (savings|opportunity)|request an assessment|book a .*assessment/.test(text)) a.classList.add("la-post-cta");
    }
  }
  function run() {
    var root = document.getElementById("blogPostContent") || document.querySelector(".blog-html");
    if (!root) return;
    try { markFaq(root); markCta(root); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* Blog Post bottom bands (/post/... only). HighLevel does not run <script> tags in the bottom Custom Code on Blog Post pages,
   so the bottom markup script there never loads. This loader runs from the top Custom Code instead and loads the same
   insights-v2-bottom-markup.js (email subscribe band, 30-minute conversation CTA band, L&A footer) into the bottom slot.
   Idempotent: does nothing if the bands are already on the page, and keeps watching briefly in case HighLevel re-renders the slot.
   Does nothing on /insights (Blog Home), which does not load this file and already renders its own bottom block. */
(function () {
  "use strict";
  if (!/^\/post(\/|$)/.test(location.pathname)) return;
  var self = document.currentScript;
  var base = self && self.src ? self.src.replace(/insights-post\.js(\?.*)?$/, "") : "";
  if (!base) return;
  var loading = false, tries = 0;

  function present() {
    return !!(document.getElementById("la-ins-subscribe") || document.querySelector(".la-ins-bottom") || document.querySelector("footer.la-footer"));
  }
  function slot() {
    var tags = document.querySelectorAll('script[src*="insights-v2-bottom-markup.js"]');
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].getAttribute("data-la-post-bottom")) continue;
      var c = tags[i].closest && tags[i].closest(".custom-code-container");
      if (c) return c;
      if (tags[i].parentNode && tags[i].parentNode.nodeType === 1) return tags[i].parentNode;
    }
    var all = document.querySelectorAll("#preview-container .custom-code-container");
    return all.length > 1 ? all[all.length - 1] : null;
  }
  function dedupe() {
    var blocks = document.querySelectorAll(".la-ins-bottom");
    for (var i = 1; i < blocks.length; i++) blocks[i].parentNode.removeChild(blocks[i]);
    var foots = document.querySelectorAll("footer.la-footer");
    for (var j = 1; j < foots.length; j++) foots[j].parentNode.removeChild(foots[j]);
  }
  function load() {
    if (present()) { dedupe(); return; }
    if (loading) return;
    var target = slot();
    if (!target) {
      if (document.readyState !== "complete" || tries < 20) return;
      var pc = document.getElementById("preview-container");
      target = pc ? (pc.firstElementChild || pc) : document.body;
      var wrap = document.createElement("div");
      wrap.className = "custom-code-container la-post-bottom-fallback";
      target.appendChild(wrap);
      target = wrap;
    }
    loading = true;
    var s = document.createElement("script");
    s.src = base + "insights-v2-bottom-markup.js";
    s.setAttribute("data-la-post-bottom", "");
    s.onload = function () { loading = false; dedupe(); };
    s.onerror = function () { loading = false; };
    target.appendChild(s);
  }
  function start() {
    load();
    if (window.MutationObserver) {
      var pending = false;
      var mo = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; load(); }, 100);
      });
      mo.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); dedupe(); }, 15000);
    }
    var iv = setInterval(function () { tries++; load(); if (tries > 30) clearInterval(iv); }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
