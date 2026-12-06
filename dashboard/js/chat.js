/* My Chats – conversation list, messaging, simulated replies and per-message earnings */
(function () {
  'use strict';
  var E = APP.esc, active = null;
  var $ = function (id) { return document.getElementById(id); };
  var EMOJI = ['😀', '😊', '😂', '😍', '🙏', '👍', '👏', '🎉', '🔥', '❤️', '🌍', '🇰🇪', '🇳🇬', '🇬🇭', '🇿🇦', '☕', '🍲', '🎶', '📚', '💬', '🤝', '✨', '😅', '🙌'];

  function isNarrow() { return window.matchMedia('(max-width: 900px)').matches; }

  /* ---------- conversation list ---------- */
  function renderList() {
    var q = $('convSearch').value.trim().toLowerCase();
    var items = CD.sortedConversations().filter(function (x) {
      if (!q) return true;
      return (x.p.name + ' ' + x.p.country + ' ' + (x.last ? x.last.text : '')).toLowerCase().indexOf(q) !== -1;
    });
    $('convList').innerHTML = items.length ? items.map(function (x) {
      var last = x.last ? (x.last.from === 'me' ? 'You: ' : '') + x.last.text : 'No messages yet';
      return '<button class="conv' + (x.pid === active ? ' active' : '') + (x.c.unread ? ' has-unread' : '') + '" data-open="' + x.pid + '">' + APP.avatar(x.p, 48) +
        '<span class="mid"><b>' + E(x.p.name) + '</b><span class="ctry">' + x.p.flag + ' ' + E(x.p.country) + '</span><span class="last" style="display:block">' + E(last) + '</span></span>' +
        '<span class="end"><span>' + (x.last ? CD.listTime(x.last.ts) : '') + '</span>' + (x.c.unread ? '<span class="unread">' + x.c.unread + '</span>' : '<span></span>') + '</span></button>';
    }).join('') : '<div class="empty"><h4>' + (q ? 'No matches' : 'No conversations yet') + '</h4>' + (q ? 'Try another name.' : 'Find people on the Discover page.') + '</div>';
  }

  /* ---------- header, stats, info panel ---------- */
  function renderHeader() {
    var p = CD.profile(active), ps = CD.partnerStats(active);
    $('headAv').innerHTML = APP.avatar(p, 44);
    $('headName').textContent = p.name;
    $('headCtry').innerHTML = p.flag + ' ' + E(p.country) + ' · ' + (p.online ? '<span class="pos">Online</span>' : 'Offline');
    $('headRate').textContent = 'Earn ' + CD.money(p.rate) + ' per qualifying message';
    $('chatStats').innerHTML = '<span><b>Earn ' + CD.money(p.rate) + ' per qualifying message</b></span><span>Qualifying messages <b>' + ps.qty + '</b></span><span class="earned">Earned here <b>' + CD.money(ps.earned) + '</b></span>';
    $('info').innerHTML = APP.avatar(p, 92) + '<h4>' + E(p.name) + '</h4><div class="muted">' + p.flag + ' ' + E(p.country) + '</div>' + APP.statusText(p) +
      '<div class="box"><h5>Earnings</h5><div class="kv"><span>Rate per message</span><b>' + CD.money(p.rate) + '</b></div><div class="kv"><span>Qualifying messages</span><b>' + ps.qty + '</b></div><div class="kv"><span>Total earned</span><b class="pos">' + CD.money(ps.earned) + '</b></div></div>' +
      '<div class="box"><h5>Why they are here</h5>' + E(p.why) + '</div><div class="box"><h5>Interested in</h5>' + E(p.wants) + '</div>' +
      '<button class="btn ghost block" data-view="' + p.id + '">View full profile</button>' +
      '<button class="btn danger block" id="rmConn"' + (CD.isConnected(p.id) ? '' : ' hidden') + '>Remove connection</button>';
    var rm = $('rmConn'); if (rm) rm.onclick = function () { APP.toggleConn(p.id); };
  }

  /* ---------- messages ---------- */
  function renderMessages(scroll) {
    var c = CD.state.conversations[active], html = '', lastDay = '';
    c.messages.forEach(function (m) {
      var d = CD.dayLabel(m.ts);
      if (d !== lastDay) { html += '<div class="day-sep">' + d + '</div>'; lastDay = d; }
      if (m.from === 'system') { html += '<div class="msg system"><div class="bubble">' + E(m.text) + '</div></div>'; return; }
      html += '<div class="msg ' + m.from + '"><div class="bubble">' + E(m.text) + '</div><span class="time">' + CD.time(m.ts) + '</span>' +
        (m.from === 'me' ? (m.earned ? '<span class="earn">' + CD.money(m.earned, { sign: true }) + ' earned</span>' : (m.note ? '<span class="noearn">' + E(m.note) + '</span>' : '')) : '') + '</div>';
    });
    var box = $('msgs'); box.innerHTML = html;
    if (scroll !== false) { box.style.scrollBehavior = 'auto'; box.scrollTop = box.scrollHeight; box.style.scrollBehavior = ''; }
    updateTyping();
  }
  function updateTyping() {
    var t = CD.isTyping(active);
    $('typing').hidden = !t;
    if (t) { $('typingName').textContent = CD.profile(active).name.split(' ')[0] + ' is typing…'; var b = $('msgs'); b.scrollTop = b.scrollHeight; }
  }

  /* ---------- open a conversation ---------- */
  function open(pid) {
    if (!CD.state.conversations[pid]) return;
    active = pid; CD.activeChat = pid;
    var c = CD.state.conversations[pid];
    if (c.unread) { c.unread = 0; CD.save(); }
    $('chatEmpty').hidden = true; $('pane').hidden = false;
    $('layout').classList.add('show-conv');
    renderHeader(); renderMessages(); renderList();
    history.replaceState(null, '', 'chats.html?with=' + pid);
    if (!isNarrow()) $('msgInput').focus();
  }
  function closeToList() {
    active = null; CD.activeChat = null;
    $('layout').classList.remove('show-conv');
    $('pane').hidden = true; $('chatEmpty').hidden = false; $('info').innerHTML = '';
    history.replaceState(null, '', 'chats.html'); renderList();
  }

  /* ---------- sending ---------- */
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!active) return;
    var input = $('msgInput');
    var res = CD.sendMessage(active, input.value);
    if (!res.ok) { APP.toast(res.reason, 'error'); return; }
    input.value = ''; $('emojiPop').hidden = true;
    renderMessages(); renderHeader(); renderList();
    if (res.earned && CD.state.settings.notifyEarnings) APP.toast(CD.money(res.earned, { sign: true }) + ' earned', 'success');
    if (!res.earned) APP.toast('Sent, but too short to qualify for earnings.', 'info');
    input.focus();
  });

  /* ---------- emoji ---------- */
  $('emojiPop').innerHTML = EMOJI.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
  $('emojiBtn').onclick = function (e) { e.stopPropagation(); $('emojiPop').hidden = !$('emojiPop').hidden; };
  $('emojiPop').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = $('msgInput'); i.value += b.textContent; i.focus();
  };
  document.addEventListener('click', function (e) { if (!e.target.closest('#emojiPop') && !e.target.closest('#emojiBtn')) $('emojiPop').hidden = true; });

  /* ---------- wiring ---------- */
  $('convList').addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) open(b.getAttribute('data-open')); });
  $('convSearch').addEventListener('input', renderList);
  $('backBtn').onclick = closeToList;
  $('headView').onclick = function () { APP.openProfile(active); };

  document.addEventListener('cd:reply', function (e) {
    if (e.detail.pid === active) { var c = CD.state.conversations[active]; c.unread = 0; CD.save(); renderMessages(); renderHeader(); }
    else if (CD.state.settings.notifyMessages) { var p = CD.profile(e.detail.pid); if (p) APP.toast('New message from ' + p.name, 'info'); }
  });
  document.addEventListener('cd:change', function () { renderList(); if (active) { renderHeader(); updateTyping(); } });
  window.addEventListener('resize', function () { if (!isNarrow() && !active) { var first = CD.sortedConversations()[0]; if (first) open(first.pid); } });

  /* ---------- initial state ---------- */
  var want = new URLSearchParams(location.search).get('with');
  renderList();
  if (want && CD.state.conversations[want]) open(want);
  else if (want && CD.profile(want)) { CD.startChat(want); open(want); }
  else if (!isNarrow()) { var f = CD.sortedConversations()[0]; if (f) open(f.pid); }
})();
