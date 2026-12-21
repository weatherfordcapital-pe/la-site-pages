/*!
 * L&A Closed-Loop Attribution Capture (v1.0, 2026-12-21)
 * Owner: L&A | Site Ops. Spec: revenue-brain/CLOSED_LOOP_ATTRIBUTION_SPEC.md
 *
 * What it does
 *  1. Reads utm_source, utm_medium, utm_campaign, utm_content, utm_term and asset_id from the landing URL.
 *  2. Persists FIRST touch (written once, never overwritten) and LAST touch (updated on every tagged visit)
 *     in localStorage, mirrored to a first-party cookie on .leahyassociates.com (180 days).
 *  3. Passes attribution into HighLevel as URL query parameters on embedded forms, surveys and the
 *     Discovery Call booking widget, and on links that point to those widgets.
 *  4. Re-applies decoration if a page script rewrites an embed src/href (attribute observer).
 *  5. Best-effort: fills matching hidden inputs inside same-origin forms (never touches cross-origin iframes).
 *
 * HighLevel hidden-field query keys (contact custom fields created 2026-12-21):
 *  attr_lead_source_channel, attr_firsttouch_asset_id, attr_lasttouch_asset_id,
 *  attr_utm_source, attr_utm_medium, attr_utm_campaign, attr_utm_content, attr_landing_page_url
 * Never put personal data (names, emails, phones) in URLs.
 */
(function (w, d) {
  "use strict";
  if (w.__laAttributionLoaded) return;
  w.__laAttributionLoaded = true;

  var FIRST_KEY = "la_attr_first_v1";
  var LAST_KEY = "la_attr_last_v1";
  var MAX_AGE_DAYS = 180;
  var PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "asset_id"];

  // HighLevel widget hosts used by leahyassociates.com embeds (forms + booking calendar).
  var HL_HOSTS = [
    /(^|\.)leadconnectorhq\.com$/i,
    /(^|\.)msgsndr\.com$/i,
    /(^|\.)monolithic\.marketing$/i,
    /(^|\.)ludicrous\.cloud$/i
  ];
  var HL_PATH = /\/widget\/(form|survey|booking|bookings)\//i;

  // utm_source + utm_medium -> Lead Source Channel (controlled vocabulary in the spec).
  var CHANNELS = {
    linkedin: { outbound: "LinkedIn Outbound", _default: "LinkedIn Organic" },
    x: { outbound: "X Outbound", _default: "X Organic" },
    twitter: { outbound: "X Outbound", _default: "X Organic" },
    youtube: { _default: "YouTube" },
    instagram: { _default: "Instagram" },
    facebook: { _default: "Facebook" },
    tiktok: { _default: "TikTok" },
    seo: { _default: "SEO/Article" },
    google: { organic: "SEO/Article", _default: "SEO/Article" },
    article: { _default: "SEO/Article" },
    newsletter: { _default: "Newsletter" },
    email: { outbound: "Direct Outbound Email", cold_email: "Direct Outbound Email", _default: "Direct Outbound Email" },
    outbound: { _default: "Direct Outbound Email" },
    handwrytten: { _default: "Direct Mail/Handwrytten" },
    direct_mail: { _default: "Direct Mail/Handwrytten" },
    directmail: { _default: "Direct Mail/Handwrytten" },
    cpa: { _default: "CPA Referral" },
    pe_sponsor: { _default: "PE Sponsor Referral" },
    pe: { _default: "PE Sponsor Referral" },
    website: { _default: "Direct/Inbound" },
    direct: { _default: "Direct/Inbound" }
  };

  function safeGet(store, k) { try { return w[store].getItem(k); } catch (e) { return null; } }
  function safeSet(store, k, v) { try { w[store].setItem(k, v); } catch (e) {} }

  function readCookie(name) {
    var m = d.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    if (!m) return null;
    try { return decodeURIComponent(m[1]); } catch (e) { return null; }
  }
  function writeCookie(name, value) {
    var host = w.location.hostname;
    var domain = /(^|\.)leahyassociates\.com$/i.test(host) ? "; domain=.leahyassociates.com" : "";
    var secure = w.location.protocol === "https:" ? "; Secure" : "";
    d.cookie = name + "=" + encodeURIComponent(value) + "; path=/; max-age=" + (MAX_AGE_DAYS * 86400) +
      "; SameSite=Lax" + domain + secure;
  }
  function load(key) {
    var raw = safeGet("localStorage", key) || readCookie(key);
    if (!raw) return null;
    try {
      var obj = JSON.parse(raw);
      if (obj && obj.ts && (Date.now() - obj.ts) > MAX_AGE_DAYS * 86400000 && key === LAST_KEY) return null;
      return obj;
    } catch (e) { return null; }
  }
  function save(key, obj) {
    var raw = JSON.stringify(obj);
    safeSet("localStorage", key, raw);
    writeCookie(key, raw);
  }

  function clean(v) {
    if (v == null) return "";
    return String(v).trim().slice(0, 200);
  }

  function readUrlTouch() {
    var q;
    try { q = new URLSearchParams(w.location.search); } catch (e) { return null; }
    var t = {}, tagged = false;
    PARAMS.forEach(function (p) {
      var v = clean(q.get(p));
      if (v) { t[p] = v; tagged = true; }
    });
    // asset_id defaults to utm_content (existing convention: utm_content carries the asset ID).
    if (!t.asset_id && t.utm_content) t.asset_id = t.utm_content;
    if (!tagged) return null;
    t.landing_page = w.location.origin + w.location.pathname + (w.location.hash || "");
    t.referrer = clean(d.referrer).split("?")[0];
    t.ts = Date.now();
    t.channel = deriveChannel(t);
    return t;
  }

  function deriveChannel(t) {
    var src = (t.utm_source || "").toLowerCase();
    var med = (t.utm_medium || "").toLowerCase();
    if (CHANNELS[src]) {
      var m = CHANNELS[src];
      if (med.indexOf("outbound") !== -1 && m.outbound) return m.outbound;
      return m[med] || m._default;
    }
    if (!src) {
      var ref = (t.referrer || "").toLowerCase();
      if (/linkedin\.com|lnkd\.in/.test(ref)) return "LinkedIn Organic";
      if (/youtube\.com|youtu\.be/.test(ref)) return "YouTube";
      if (/(^|\/|\.)x\.com|twitter\.com|t\.co/.test(ref)) return "X Organic";
      if (/instagram\.com/.test(ref)) return "Instagram";
      if (/facebook\.com|fb\.me/.test(ref)) return "Facebook";
      if (/tiktok\.com/.test(ref)) return "TikTok";
      if (/google\.|bing\.com|duckduckgo\.com/.test(ref)) return "SEO/Article";
    }
    return src ? src : "Direct/Inbound";
  }

  function untaggedTouch() {
    var t = { landing_page: w.location.origin + w.location.pathname + (w.location.hash || ""), referrer: clean(d.referrer).split("?")[0], ts: Date.now() };
    t.channel = deriveChannel(t);
    return t;
  }

  var urlTouch = readUrlTouch();
  var first = load(FIRST_KEY);
  var last = load(LAST_KEY);

  if (!first) { first = urlTouch || untaggedTouch(); save(FIRST_KEY, first); }
  if (urlTouch) { last = urlTouch; save(LAST_KEY, last); }
  else if (!last) { last = first; save(LAST_KEY, last); }

  function buildParams() {
    var p = {};
    p.attr_lead_source_channel = clean(last.channel || first.channel);
    p.attr_firsttouch_asset_id = clean(first.asset_id);
    p.attr_lasttouch_asset_id = clean(last.asset_id);
    p.attr_utm_source = clean(last.utm_source);
    p.attr_utm_medium = clean(last.utm_medium);
    p.attr_utm_campaign = clean(last.utm_campaign);
    p.attr_utm_content = clean(last.utm_content);
    p.attr_landing_page_url = clean(first.landing_page);
    p.attr_firsttouch_utm_source = clean(first.utm_source);
    p.attr_firsttouch_utm_medium = clean(first.utm_medium);
    p.attr_firsttouch_utm_campaign = clean(first.utm_campaign);
    // Also forward standard UTMs so HighLevel native attribution (attributionSource) records them.
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (last[k]) p[k] = clean(last[k]); });
    return p;
  }

  function isHL(url) {
    try {
      var u = new URL(url, w.location.href);
      var hostOk = HL_HOSTS.some(function (rx) { return rx.test(u.hostname); });
      return hostOk && HL_PATH.test(u.pathname);
    } catch (e) { return false; }
  }

  function decorate(url) {
    try {
      var u = new URL(url, w.location.href);
      var p = buildParams();
      Object.keys(p).forEach(function (k) {
        if (p[k] && !u.searchParams.has(k)) u.searchParams.set(k, p[k]);
      });
      return u.toString();
    } catch (e) { return url; }
  }

  function decorateEmbeds(root) {
    var scope = root && root.querySelectorAll ? root : d;
    var frames = scope.querySelectorAll("iframe[src]");
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      var src = f.getAttribute("src");
      // Re-check on every pass (not a one-time flag): page scripts such as the Lead Intake
      // "business case prefill" rebuild the iframe src from the bare base URL and would
      // otherwise drop the attr_* parameters. decorate() is idempotent, so this is a no-op
      // once the parameters are present.
      if (src && isHL(src)) {
        var next = decorate(src);
        if (next !== src) f.setAttribute("src", next);
      }
    }
    var links = scope.querySelectorAll("a[href]");
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var href = a.getAttribute("href");
      if (href && isHL(href)) {
        var nh = decorate(href);
        if (nh !== href) a.setAttribute("href", nh);
      }
    }
    fillSameOriginInputs(scope);
  }

  // Same-origin only: map inputs by name, id or data-q containing the attr_ key. Cross-origin iframes are skipped.
  function fillSameOriginInputs(scope) {
    var p = buildParams();
    var inputs;
    try { inputs = scope.querySelectorAll("input, textarea, select"); } catch (e) { return; }
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      var key = ((el.getAttribute("name") || "") + " " + (el.id || "") + " " + (el.getAttribute("data-q") || "")).toLowerCase();
      Object.keys(p).forEach(function (k) {
        if (p[k] && key.indexOf(k) !== -1 && !el.value) {
          el.value = p[k];
          try {
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          } catch (e) {}
        }
      });
    }
  }

  function start() {
    decorateEmbeds(d);
    if (w.MutationObserver) {
      var pending = false;
      var mo = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; decorateEmbeds(d); }, 150);
      });
      mo.observe(d.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "href"]
      });
    }
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start);
  else start();

  // Public helper for Site Ops debugging and for custom CTA buttons.
  w.LAAttribution = {
    first: function () { return load(FIRST_KEY); },
    last: function () { return load(LAST_KEY) || load(FIRST_KEY); },
    params: buildParams,
    decorateUrl: decorate,
    refresh: function () { decorateEmbeds(d); }
  };
})(window, document);
