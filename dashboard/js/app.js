/* ChatDollar – shared UI: sidebar, top bar, toasts, modals, profile cards, charts */
(function () {
  'use strict';
  CD.init();
  var page = document.body.getAttribute('data-page') || '';

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  var ICONS = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    dollar: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    card: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    collapse: '<polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    down: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    up: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    msg: '<path d="M4 4h16v12H7l-3 3z"/>',
    send2: '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>'
  };
  function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  var LOGO = '<span class="logo-img"><img src="assets/images/chatdollar-logo-96.webp" alt="ChatDollar logo" width="42" height="42"></span>';

  function avatar(p, size, showPres) {
    return '<span class="av" style="width:' + size + 'px;height:' + size + 'px"><img src="' + CD.avatar(p) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      (showPres === false ? '' : '<i class="pres' + (p.online ? ' on' : '') + '"></i>') + '</span>';
  }
  function statusText(p) { return '<span class="status-text' + (p.online ? ' on' : '') + '"><i></i>' + (p.online ? 'Online' : 'Offline') + '</span>'; }

  /* ---------------- toast & modal ---------------- */
  function toast(msg, type) {
    var box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast ' + (type || 'info'); t.textContent = msg; box.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 300); }, 3600);
  }
  function modal(html, opts) {
    opts = opts || {};
    var bg = document.createElement('div'); bg.className = 'modal-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true');
    bg.innerHTML = '<div class="modal ' + (opts.size || '') + '"><button class="icon-btn modal-x" data-close aria-label="Close">' + icon('x') + '</button>' + html + '</div>';
    document.body.appendChild(bg);
    function close() { bg.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-close]')) close(); });
    var first = bg.querySelector('.btn, input'); if (first && opts.focus !== false) first.focus();
    return { el: bg, close: close };
  }
  function confirmBox(o) {
    return new Promise(function (resolve) {
      var m = modal('<div class="modal-pad"><h3>' + esc(o.title) + '</h3><p class="muted" style="margin-top:8px">' + esc(o.message) + '</p><div class="modal-actions"><button class="btn ghost" data-close id="cNo">Cancel</button><button class="btn ' + (o.danger ? 'danger solid' : '') + '" id="cYes">' + esc(o.confirmText || 'Confirm') + '</button></div></div>', { size: 'sm' });
      m.el.querySelector('#cYes').onclick = function () { m.close(); resolve(true); };
      var obs = new MutationObserver(function () { if (!document.body.contains(m.el)) { obs.disconnect(); resolve(false); } });
      obs.observe(document.body, { childList: true });
    });
  }

  /* ---------------- profile card / detail ---------------- */
  function profileCard(p) {
    return '<article class="card pcard">' +
      '<div class="pcard-top">' + avatar(p, 60) + '<div style="min-width:0"><h4>' + esc(p.name) + '</h4><div class="country">' + p.flag + ' ' + esc(p.country) + '</div>' + statusText(p) + '</div></div>' +
      '<div class="want"><b>Interested in</b>' + esc(p.wants) + '<div class="muted small" style="margin-top:2px">' + esc(p.activity) + '</div></div>' +
      '<div class="tags"><span class="badge">' + esc(p.category) + '</span>' + p.langs.slice(0, 2).map(function (l) { return '<span class="badge gray">' + esc(l) + '</span>'; }).join('') + '</div>' +
      '<div class="pcard-foot"><span class="rate">' + CD.money(p.rate) + ' <small>/ qualifying msg</small></span></div>' +
      '<div class="pcard-actions"><button class="btn" data-chat="' + p.id + '">' + icon('chat') + 'Start Chat</button><button class="btn ghost" data-view="' + p.id + '">View Profile</button></div>' +
      '</article>';
  }
  function openProfile(id) {
    var p = CD.profile(id); if (!p) return;
    var st = CD.partnerStats(id), conn = CD.isConnected(id);
    var html = '<div class="pm-hero">' + avatar(p, 104) + '<div><h3>' + esc(p.name) + '</h3><div>' + p.flag + ' ' + esc(p.city) + ', ' + esc(p.country) + '</div>' + statusText(p) + '</div></div>' +
      '<div class="pm-body"><div class="pm-why"><small>Why I want to connect</small>“' + esc(p.why) + '”</div>' +
      '<div class="pm-grid">' +
      '<div class="full"><h5>About</h5>' + esc(p.bio) + '</div>' +
      '<div><h5>Wants to learn / discuss</h5><b>' + esc(p.wants) + '</b><div class="muted small">' + esc(p.activity) + '</div></div>' +
      '<div><h5>Conversation rate</h5><span class="rate" style="font-size:20px">' + CD.money(p.rate) + '</span> <span class="muted small">per qualifying message</span>' + (st.qty ? '<div class="small pos">You earned ' + CD.money(st.earned) + ' here so far</div>' : '') + '</div>' +
      '<div><h5>Preferred activities</h5><ul>' + p.activities.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h5>Languages they speak</h5>' + esc(p.speaks.join(', ')) + '<h5 style="margin-top:10px">African language / interest</h5>' + esc(p.langs.join(', ')) + '</div>' +
      '<div class="full"><h5>Availability</h5>' + esc(p.availability) + ' · ' + (p.online ? 'Online now' : 'Offline right now') + '</div>' +
      '</div><div class="modal-actions"><button class="btn ghost" data-toggle-conn="' + p.id + '">' + (conn ? 'Remove connection' : 'Add to connections') + '</button><button class="btn" data-chat="' + p.id + '">' + icon('chat') + 'Start Chat</button></div></div>';
    var m = modal(html);
    m.el.querySelector('[data-toggle-conn]').onclick = function () { toggleConn(id); m.close(); };
  }
  function toggleConn(id) {
    var p = CD.profile(id);
    if (CD.isConnected(id)) { CD.removeConnection(id); toast('Removed ' + p.name + ' from your connections.', 'info'); }
    else { CD.addConnection(id); toast(p.name + ' added to your connections.', 'success'); }
  }

  function statusBadge(st) {
    var cls = { Completed: 'ok', Pending: 'warn', Processing: 'info', Rejected: 'bad' }[st] || 'gray';
    return '<span class="badge ' + cls + '">' + esc(st) + '</span>';
  }

  /* ---------------- chart ---------------- */
  function barChart(el, labels, values, highlightLast) {
    var max = Math.max.apply(null, values.concat([0.01]));
    el.innerHTML = '<div class="chart" role="img" aria-label="Earnings chart">' + values.map(function (v, i) {
      var h = Math.max(v / max * 100, v > 0 ? 3 : 1);
      return '<div class="col" title="' + esc(labels[i]) + ': ' + CD.money(v) + '"><div class="bar-area"><div class="bar' + (highlightLast && i === values.length - 1 ? ' today' : '') + '" style="height:' + h + '%"><span class="v">' + CD.money(v) + '</span></div></div><span class="x">' + esc(labels[i]) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------------- tag input ---------------- */
  function tagInput(el, initial) {
    var tags = (initial || []).slice();
    el.classList.add('tags-input');
    function render() {
      el.innerHTML = tags.map(function (t, i) { return '<span class="tag-chip">' + esc(t) + '<button type="button" data-rm="' + i + '" aria-label="Remove ' + esc(t) + '">×</button></span>'; }).join('') + '<input type="text" placeholder="Type and press Enter" aria-label="Add item">';
      var inp = el.querySelector('input');
      function add() { var v = inp.value.replace(/,/g, '').trim(); if (v && tags.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) === -1 && tags.length < 12) { tags.push(v.slice(0, 30)); render(); el.querySelector('input').focus(); } else inp.value = ''; }
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
        else if (e.key === 'Backspace' && !inp.value && tags.length) { tags.pop(); render(); el.querySelector('input').focus(); }
      });
      inp.addEventListener('blur', function () { if (inp.value.trim()) add(); });
      el.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { tags.splice(+b.getAttribute('data-rm'), 1); render(); }; });
    }
    render();
    return { get: function () { var inp = el.querySelector('input'); if (inp && inp.value.trim()) { tags.push(inp.value.trim()); inp.value = ''; } return tags.slice(); } };
  }

  /* ---------------- shell ---------------- */
  var NAV = [
    { href: 'dashboard.html', key: 'dashboard', label: 'Dashboard', icon: 'home' },
    { href: 'discover.html', key: 'discover', label: 'Discover People', icon: 'compass' },
    { href: 'chats.html', key: 'chats', label: 'My Chats', icon: 'chat', badge: true },
    { href: 'connections.html', key: 'connections', label: 'My Connections', icon: 'users' },
    { href: 'earnings.html', key: 'earnings', label: 'My Earnings', icon: 'trend' },
    { href: 'withdrawals.html', key: 'withdrawals', label: 'Withdrawals', icon: 'card' },
    { href: 'transactions.html', key: 'transactions', label: 'Transaction History', icon: 'list' },
    { href: 'profile.html', key: 'profile', label: 'My Profile', icon: 'user' },
    { href: 'settings.html', key: 'settings', label: 'Settings', icon: 'sliders' }
  ];

  function buildShell() {
    var sb = document.getElementById('sidebar'), tb = document.getElementById('topbar');
    if (!sb || !tb) return;
    var current = NAV.filter(function (n) { return n.key === page; })[0];
    sb.innerHTML = '<a class="brand" href="dashboard.html" aria-label="ChatDollar home">' + LOGO + '<span class="brand-text"><span class="brand-name">ChatDollar<b>.Site</b></span><span class="brand-tag">Get paid to chat</span></span></a>' +
      '<nav class="nav" aria-label="Main">' + NAV.map(function (n) {
        return '<a href="' + n.href + '" class="' + (n.key === page ? 'active' : '') + '" title="' + n.label + '"' + (n.key === page ? ' aria-current="page"' : '') + '>' + icon(n.icon) + '<span class="label">' + n.label + '</span>' + (n.badge ? '<span class="badge-count" id="navUnread" hidden></span><i class="dot" id="navDot" hidden></i>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<button class="side-status" id="sideStatus" type="button"><span class="sdot"></span><span id="sideStatusTxt"></span></button>';
    tb.innerHTML = '<a class="top-brand" href="dashboard.html" aria-label="ChatDollar home">' + LOGO + '<span class="brand-name">ChatDollar<b>.Site</b></span></a>' +
      '<button class="icon-btn" id="menuBtn" aria-label="Open menu">' + icon('menu') + '</button>' +
      '<button class="icon-btn" id="collapseBtn" aria-label="Collapse sidebar">' + icon('collapse') + '</button>' +
      '<h1>' + (current ? current.label : '') + '</h1><span class="spacer"></span>' +
      '<a class="header-online" href="discover.html" title="Foreigners online right now"><span class="od"></span><b data-online-count></b><span>online</span></a>' +
      '<a class="chip money" href="earnings.html" title="Available balance"><span class="lt-d">Balance</span><span class="lt-m">Earn</span> <b id="topBalance"></b></a>' +
      '<a class="chip country-chip" href="profile.html" title="Your country"><span id="topFlag"></span><span id="topCountry"></span></a>' +
      '<button class="chip status-btn" id="statusBtn" title="Click to change availability"><span class="sdot"></span><span id="statusTxt"></span></button>' +
      '<a class="top-user" href="profile.html" title="My profile"><img id="topAv" alt=""><span id="topName"></span></a>';
    var ov = document.createElement('div'); ov.className = 'overlay'; ov.hidden = true; document.body.appendChild(ov);
    function setNav(open) { document.body.classList.toggle('nav-open', open); ov.hidden = !open; }
    document.getElementById('menuBtn').onclick = function () { setNav(true); };
    ov.onclick = function () { setNav(false); };
    sb.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    try { if (localStorage.getItem('cd_collapsed') === '1') document.body.classList.add('collapsed'); } catch (e) { /* ignore */ }
    document.getElementById('collapseBtn').onclick = function () {
      var c = document.body.classList.toggle('collapsed');
      try { localStorage.setItem('cd_collapsed', c ? '1' : '0'); } catch (e) { /* ignore */ }
    };
    function toggleStatus() {
      var u = CD.state.user; u.status = u.status === 'available' ? 'unavailable' : 'available'; CD.save();
      toast('You are now marked as ' + (u.status === 'available' ? 'Available' : 'Unavailable') + '.', 'success');
    }
    document.getElementById('statusBtn').onclick = toggleStatus;
    document.getElementById('sideStatus').onclick = toggleStatus;
    refreshShell();
    initOnline();
  }
  function refreshShell() {
    if (!document.getElementById('topBalance')) return;
    var st = CD.stats(), u = CD.state.user, on = u.status === 'available';
    document.getElementById('topBalance').textContent = CD.money(st.available);
    var cn = CD.country(u.country);
    document.getElementById('topFlag').innerHTML = flag(u.country, 20);
    document.getElementById('topCountry').textContent = cn ? cn.code : '';
    var ss = document.getElementById('sideStatus'); if (ss) { ss.classList.toggle('off', !on); document.getElementById('sideStatusTxt').textContent = on ? 'Available · tap to switch' : 'Unavailable · tap to switch'; }
    paintOnline();
    var sb = document.getElementById('statusBtn'); sb.classList.toggle('off', !on);
    document.getElementById('statusTxt').textContent = on ? 'Available' : 'Unavailable';
    document.getElementById('topAv').src = CD.userAvatar();
    document.getElementById('topName').textContent = u.username || 'You';
    var nu = document.getElementById('navUnread'), nd = document.getElementById('navDot');
    if (nu) { nu.hidden = !st.unread; nu.textContent = st.unread; nd.hidden = !st.unread; }
  }

  /* ---------------- responsive tables: copy header text onto each cell ---------------- */
  function labelTables() {
    document.querySelectorAll('table.tbl').forEach(function (t) {
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) { if (heads[i] && td.getAttribute('data-label') !== heads[i]) td.setAttribute('data-label', heads[i]); });
      });
    });
  }
  var tblTimer;
  new MutationObserver(function () { clearTimeout(tblTimer); tblTimer = setTimeout(labelTables, 30); }).observe(document.body, { childList: true, subtree: true });
  labelTables();

  /* ---------------- global events ---------------- */
  document.addEventListener('click', function (e) {
    var chat = e.target.closest('[data-chat]');
    if (chat) { var id = chat.getAttribute('data-chat'); if (CD.startChat(id)) location.href = 'chats.html?with=' + encodeURIComponent(id); return; }
    var view = e.target.closest('[data-view]');
    if (view) { openProfile(view.getAttribute('data-view')); return; }
    var conn = e.target.closest('[data-connect]');
    if (conn) { toggleConn(conn.getAttribute('data-connect')); }
  });
  document.addEventListener('cd:change', refreshShell);
  document.addEventListener('cd:reply', function (e) {
    if (e.detail.viewing || !CD.state.settings.notifyMessages || page === 'chats') return;
    var p = CD.profile(e.detail.pid); if (p) toast('New message from ' + p.name, 'info');
  });
  document.addEventListener('cd:withdrawal', function (e) {
    if (CD.state.settings.notifyWithdrawals) toast('Withdrawal of ' + CD.money(e.detail.w.amount) + ' to ' + e.detail.w.method + ' completed.', 'success');
  });

  /* ---------------- country flag (image, with emoji fallback for offline) ---------------- */
  function flag(name, h) {
    var c = CD.country(name); h = h || 20;
    if (!c) return '<span class="flag-emoji" style="font-size:' + (h - 2) + 'px">🌍</span>';
    return '<img class="flag-img" src="https://flagcdn.com/w40/' + c.code.toLowerCase() + '.png" srcset="https://flagcdn.com/w80/' + c.code.toLowerCase() + '.png 2x" alt="' + esc(c.name) + ' flag" height="' + h + '" onerror="this.outerHTML=\'<span class=&quot;flag-emoji&quot;>' + CD.flagEmoji(c.code) + '</span>\'">';
  }

  /* ---------------- online-now counter (same illustrative bands as the landing page) ---------------- */
  var BANDS = [[1000,1400],[1000,1400],[1000,1350],[1000,1300],[1000,1300],[1000,1350],[1050,1450],[1100,1500],[1150,1550],[1250,1700],[1300,1750],[1400,1850],
               [1500,1950],[1550,1980],[1550,1990],[1600,1990],[1650,1995],[1700,1999],[2050,2350],[2100,2400],[2150,2450],[2200,2500],[2150,2500],[2100,2450]];
  var onlineN = 0;
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function band() { return BANDS[new Date().getHours()]; }
  function paintOnline(n) {
    if (n != null) onlineN = n;
    var t = Math.round(onlineN).toLocaleString('en-US');
    document.querySelectorAll('[data-online-count]').forEach(function (el) { el.textContent = t; });
  }
  function initOnline() {
    var b = band(), saved = 0;
    try { saved = parseInt(localStorage.getItem('cd_online'), 10) || 0; } catch (e) { /* ignore */ }
    onlineN = (saved >= b[0] && saved <= b[1]) ? saved : rnd(b[0], b[1]);
    paintOnline();
    setInterval(function () {
      if (document.hidden) return;
      var bb = band(), from = onlineN, to;
      if (from < bb[0] || from > bb[1]) to = Math.max(bb[0], Math.min(bb[1], from + (from < bb[0] ? 1 : -1) * rnd(40, 110)));
      else to = Math.max(bb[0], Math.min(bb[1], from + rnd(3, 28) * (rnd(bb[0], bb[1]) >= from ? 1 : -1)));
      var t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1600); paintOnline(from + (to - from) * (k * (2 - k))); if (k < 1) requestAnimationFrame(step); })(t0);
      try { localStorage.setItem('cd_online', String(to)); } catch (e) { /* ignore */ }
    }, 7000);
  }

  /* ---------------- footer ---------------- */
 function footerHtml() {
   return (
     '<div class="footer-copy">© ' +
     new Date().getFullYear() +
     " ChatDollar Site. All rights reserved.</div>"
   );
 }

  window.APP = { footerHtml: footerHtml, flag: flag, paintOnline: paintOnline, onlineText: function () { return Math.round(onlineN).toLocaleString('en-US'); }, statusBadge: statusBadge, esc: esc, icon: icon, LOGO: LOGO, avatar: avatar, statusText: statusText, toast: toast, modal: modal, confirmBox: confirmBox,
    profileCard: profileCard, openProfile: openProfile, toggleConn: toggleConn, barChart: barChart, tagInput: tagInput, refreshShell: refreshShell };

  /* ---------------- guard & boot ---------------- */
  if (page !== 'index' && !CD.state.onboarded) { location.replace('index.html'); return; }
  if (page !== 'index') { buildShell(); buildFooter(); }
  if (!document.getElementById('toasts')) { var tc = document.createElement('div'); tc.id = 'toasts'; tc.setAttribute('aria-live', 'polite'); document.body.appendChild(tc); }

})();
