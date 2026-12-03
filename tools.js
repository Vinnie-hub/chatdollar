(function () {
  "use strict";
  var BASE = "https://chatdollar.site/";
  var STORE = "ChatDollar-tools-username";
  var DEV_WA = "254707995729"; /* website development enquiries */
  var DEV_MSG = "Hello, I'm interested in website development services and would like to discuss my project.";
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };

  /* Theme (shares the marketing site's saved preference) */
  var toggle = $("#themeToggle"), icon = toggle.querySelector("i");
  function setTheme(light, persist) {
    root.classList.toggle("light-mode", light);
    icon.className = "fas " + (light ? "fa-sun" : "fa-moon");
    toggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#f8fafc" : "#0b0f2b");
    if (persist) { try { localStorage.setItem("ChatDollar-theme", light ? "light" : "dark"); } catch (e) {} }
  }
  setTheme(root.classList.contains("light-mode"), false);
  toggle.addEventListener("click", function () { setTheme(!root.classList.contains("light-mode"), true); });

  /* Link generator: username only */
  var input = $("#refInput"), hint = $("#refHint"), box = $("#linkBox"),
      copyBtn = $("#copyBtn"), waBtn = $("#waBtn"), status = $("#copyStatus"), statusTimer;
  var current = "";

  function setStatus(msg) {
    status.textContent = msg;
    clearTimeout(statusTimer);
    if (msg) statusTimer = setTimeout(function () { status.textContent = ""; }, 3000);
  }

  function update(showWarn) {
    var raw = input.value.trim().replace(/^@+/, "");
    var cleaned = raw.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 40);
    if (cleaned !== input.value) input.value = cleaned;
    hint.classList.toggle("warn", !!showWarn);
    hint.textContent = showWarn ? "Only letters, numbers, dots, dashes and underscores are allowed." : "";
    current = cleaned;

    if (current) {
      var link = BASE + "?ref=" + encodeURIComponent(current);
      box.textContent = link;
      box.classList.remove("is-empty");
      copyBtn.disabled = false;
      waBtn.classList.remove("is-disabled");
      waBtn.removeAttribute("aria-disabled");
      waBtn.href = "https://wa.me/?text=" + encodeURIComponent(
        "Get paid to chat online and teach your local language with ChatDollar. See how it works here: " + link);
      try { localStorage.setItem(STORE, current); } catch (e) {}
    } else {
      box.textContent = "Enter your username above to generate your link";
      box.classList.add("is-empty");
      copyBtn.disabled = true;
      waBtn.classList.add("is-disabled");
      waBtn.setAttribute("aria-disabled", "true");
      waBtn.removeAttribute("href");
    }
  }

  input.addEventListener("input", function () {
    var before = input.value.trim().replace(/^@+/, "");
    var after = before.replace(/[^A-Za-z0-9._-]/g, "");
    update(before !== after);
  });

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(link) {
    function done(ok) { setStatus(ok ? "Link copied to clipboard!" : "Couldn't copy automatically \u2014 please select and copy the link."); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(link).then(function () { done(true); }, function () { done(fallbackCopy(link)); });
    } else { done(fallbackCopy(link)); }
  }
  copyBtn.addEventListener("click", function () { if (current) copyText(box.textContent); });
  waBtn.addEventListener("click", function (e) {
    if (!current) { e.preventDefault(); return; }
    waBtn.target = "_blank"; waBtn.rel = "noopener";
  });

  /* Website development assistance (single service) */
  var assistBtn = $("#assistBtn"), modal = $("#assistModal"), cta = $("#assistCta"), preview = $("#assistPreview");
  cta.href = "https://wa.me/" + DEV_WA + "?text=" + encodeURIComponent(DEV_MSG);
  cta.addEventListener("click", function () { setTimeout(closeModal, 150); });
  function openModal() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.body.classList.add("assist-open");
    cta.focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    document.body.classList.remove("assist-open");
    assistBtn.focus();
  }
  assistBtn.addEventListener("click", openModal);
  $("#assistPreviewBody").addEventListener("click", openModal);
  $("#assistPreviewClose").addEventListener("click", function () { preview.hidden = true; assistBtn.focus(); });
  modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeModal(); });
  /* On phones the hint bubble tucks itself away after a few seconds so it never covers the form */
  if (window.matchMedia && window.matchMedia("(max-width:560px)").matches) {
    setTimeout(function () { preview.hidden = true; }, 7000);
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  try { input.value = localStorage.getItem(STORE) || ""; } catch (e) {}
  update(false);

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
