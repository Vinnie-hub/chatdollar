/*
 * ChatDollar – referral + support-number handling (shared by every page).
 *
 * Links made by /tools look like:  https://chatdollar.site/?ref=username&c=<coded-whatsapp-number>
 *  - ref : replaces the referral ID on every "register" button that points to MulaEarn
 *  - c   : coded WhatsApp number (see encodeWa() in tools.js) used for support/contact links
 * Both are remembered in localStorage so the visitor keeps the same referrer on every page.
 * If nothing is supplied, the referral IDs written in the HTML are left untouched.
 */
(function () {
  "use strict";
  var KEY_REF = "cd_ref", KEY_WA = "cd_wa";
  var REF_OK = /^[A-Za-z0-9._-]{2,40}$/;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }

  /* Reverse of encodeWa() in tools.js: base36 digits + 1 check character */
  function decodeWa(code) {
    try {
      if (!/^[0-9a-z]{6,20}$/i.test(code)) return "";
      var body = code.slice(0, -1).toLowerCase(), chk = code.slice(-1).toLowerCase();
      var n = 0n;
      for (var i = 0; i < body.length; i++) n = n * 36n + BigInt(parseInt(body[i], 36));
      if ((n % 997n % 36n).toString(36) !== chk) return "";
      var d = n.toString();
      return /^[1-9]\d{7,14}$/.test(d) ? d : "";
    } catch (e) { return ""; }
  }

  var params = new URLSearchParams(window.location.search);
  var qRef = (params.get("ref") || "").replace(/^@+/, "");
  var qWa = params.get("c") || "";
  if (REF_OK.test(qRef)) store(KEY_REF, qRef);
  var wa = decodeWa(qWa);
  if (wa) store(KEY_WA, wa);

  var ref = load(KEY_REF);
  if (!REF_OK.test(ref)) ref = "";
  wa = load(KEY_WA);
  if (!/^[1-9]\d{7,14}$/.test(wa)) wa = "";

  function withRef(url) {
    if (!ref) return url;
    try {
      var u = new URL(url, window.location.href);
      u.searchParams.set("ref", ref);
      return u.toString();
    } catch (e) { return url; }
  }

  function patch(root) {
    (root || document).querySelectorAll('a[href*="mulaearn.com"]').forEach(function (a) {
      if (/register/i.test(a.href)) a.href = withRef(a.href);
      if (a.target === "_blank") a.rel = "sponsored noopener";
    });
    if (wa) {
      (root || document).querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
        a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + wa);
      });
    }
  }

  /* Exposed so dynamically-rendered cards (script.js) use the same URL */
  window.ChatDollar = {
    registerUrl: function () { return withRef("https://mulaearn.com/register.php?ref=sydney"); },
    patch: patch
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { patch(); });
  else patch();
})();
