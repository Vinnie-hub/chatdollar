/* Onboarding: validate username / phone / email, save to LocalStorage, go to the dashboard */
(function () {
  'use strict';
  var s = CD.state, u = s.user;
  document.getElementById('siteFooter').innerHTML = APP.footerHtml().replace('href="dashboard.html"', 'href="index.html"');
  document.getElementById('heroLogo').innerHTML = APP.LOGO + '<span class="brand-text"><span class="brand-name">ChatDollar<b>.Site</b></span><span class="brand-tag">Get paid to chat</span></span>';

  var demo = [['emily', 'Teach me Swahili greetings?'], ['james', 'What do families eat in Kenya?'], ['olivia', 'How do I greet elders in isiZulu?'], ['michael', 'How do start-ups get funded?']];
  document.getElementById('bubbles').innerHTML = demo.map(function (d) {
    var p = CD.profile(d[0]);
    return '<div class="bub"><img src="' + CD.avatar(p) + '" alt=""><div><b>' + APP.esc(p.name) + ' ' + p.flag + '</b>' + APP.esc(d[1]) + '</div><span class="earn">' + CD.money(p.rate) + '/msg</span></div>';
  }).join('');

  var form = document.getElementById('onboard');
  var fields = { country: ['fCountry', CD.validate.country], username: ['fUser', CD.validate.username], phone: ['fPhone', CD.validate.phone], email: ['fEmail', CD.validate.emailMsg] };

  /* country picker: flag preview + dial-code hint for the phone field */
  var sel = document.getElementById('country'), phone = document.getElementById('phone'), lastDial = '';
  sel.innerHTML = '<option value="">Select your country</option>' + CD.COUNTRIES.map(function (c) { return '<option value="' + APP.esc(c.name) + '">' + APP.esc(c.name) + ' (' + c.dial + ')</option>'; }).join('');
  function onCountry() {
    var c = CD.country(sel.value);
    document.getElementById('flagPrev').innerHTML = c ? APP.flag(c.name, 20) : '🌍';
    if (!c) return;
    phone.placeholder = c.dial + ' 712 345 678';
    var v = phone.value.trim();
    if (!v || v === lastDial || v === lastDial + ' ') { phone.value = c.dial + ' '; }
    lastDial = c.dial;
  }
  sel.addEventListener('change', onCountry);

  if (s.onboarded) {
    sel.value = u.country; onCountry();
    document.getElementById('backBanner').hidden = false;
    document.getElementById('backName').textContent = u.username;
    document.getElementById('username').value = u.username;
    document.getElementById('phone').value = u.phone;
    document.getElementById('email').value = u.email;
  }

  function check(name) {
    var cfg = fields[name], input = document.getElementById(name), box = document.getElementById(cfg[0]);
    var msg = cfg[1](input.value);
    box.classList.toggle('error', !!msg);
    box.querySelector('.err').textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  Object.keys(fields).forEach(function (n) {
    var el = document.getElementById(n);
    el.addEventListener('blur', function () { if (el.value) check(n); });
    el.addEventListener('input', function () { if (document.getElementById(fields[n][0]).classList.contains('error')) check(n); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, firstBad = null;
    Object.keys(fields).forEach(function (n) { if (!check(n)) { ok = false; if (!firstBad) firstBad = n; } });
    if (!ok) { document.getElementById(firstBad).focus(); APP.toast('Please fix the highlighted fields.', 'error'); return; }
    u.country = sel.value;
    u.username = document.getElementById('username').value.trim();
    u.phone = document.getElementById('phone').value.trim();
    u.email = document.getElementById('email').value.trim();
    s.onboarded = true;
    CD.save();
    APP.toast('Welcome, ' + u.username + '!', 'success');
    setTimeout(function () { location.href = 'dashboard.html'; }, 400);
  });
})();
