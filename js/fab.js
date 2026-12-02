/* Service worker + "Install App" button for pages without their own install script. */
(function () {
  "use strict";
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
  var btn = document.getElementById("installBtn");
  if (!btn) return;
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    btn.style.display = "flex";
  });
  btn.addEventListener("click", function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () {
      deferred = null;
      btn.style.display = "none";
    });
  });
  window.addEventListener("appinstalled", function () {
    btn.style.display = "none";
    deferred = null;
  });
})();
