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
