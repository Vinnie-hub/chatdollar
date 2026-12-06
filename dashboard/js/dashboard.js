/* Dashboard – every figure is derived from CD.stats(), so it updates live.
   Visual language follows the ChatDollar landing site (teal hero, orange CTA, live profile cards, steps, ticker). */
(function () {
  'use strict';
  var root = document.getElementById('dash'), prev = {};
  var E = APP.esc;
  var WA_URL = 'https://whatsapp.com/channel/0029Vb8wTBiKbYMQ2nPhLO2R';

  var CC = { 'United States': 'US', 'United Kingdom': 'UK', 'France': 'FR', 'Canada': 'CA', 'Germany': 'DE', 'Australia': 'AU', 'Spain': 'ES', 'Italy': 'IT', 'Netherlands': 'NL', 'Japan': 'JP', 'Brazil': 'BR', 'Sweden': 'SE' };

  function greeting() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }

  /* ---------- stat cards ---------- */
  function stat(key, label, value, sub, ico) {
    var cls = 'card stat' + (prev[key] !== undefined && prev[key] !== value ? ' pulse' : '');
    prev[key] = value;
    return '<div class="' + cls + '"><div class="lbl"><span class="ico">' + APP.icon(ico) + '</span>' + label + '</div><div class="val">' + CD.money(value) + '</div><div class="sub">' + sub + '</div></div>';
  }
  function balanceCard(st) {
    var min = CD.MIN_WITHDRAW, can = st.available >= min;
    var cls = 'card stat hero' + (prev.available !== undefined && prev.available !== st.available ? ' pulse' : '');
    prev.available = st.available;
    var extra = can
      ? '<a class="btn orange sm wd-btn" href="withdrawals.html">Withdraw</a>'
      : '<div class="wd-progress"><div class="bar"><i style="width:' + Math.min(100, st.available / min * 100).toFixed(0) + '%"></i></div><small>' + CD.money(min - st.available) + ' more to reach the ' + CD.money(min) + ' minimum</small></div>';
    return '<div class="' + cls + '"><div class="lbl"><span class="ico">' + APP.icon('wallet') + '</span>Available balance</div><div class="bal-row"><div class="val">' + CD.money(st.available) + '</div>' + (can ? extra : '') + '</div><div class="sub">' + (can ? 'Ready to withdraw' : 'Keep chatting to unlock withdrawals') + '</div>' + (can ? '' : extra) + '</div>';
  }
  function mini(ico, val, label) { return '<div class="card mini"><span class="ico">' + APP.icon(ico) + '</span><div><div class="val">' + val + '</div><div class="lbl">' + label + '</div></div></div>'; }

  /* ---------- live foreigners (landing profile-card look) ---------- */
  var flip = {};   // id -> 'typing' | 'looking'
  function statusOf(p, i) {
    if (!p.online) return 'off';
    if (!flip[p.id]) flip[p.id] = (i % 2 === 0) ? 'looking' : 'typing';
    return flip[p.id];
  }
  var STATUS_TXT = { typing: 'typing…', looking: 'Looking to talk 💬', off: 'Offline' };

  function livePeople() {
    var list = CD.PROFILES.slice().sort(function (a, b) {
      var ca = CD.state.conversations[a.id] ? 1 : 0, cb = CD.state.conversations[b.id] ? 1 : 0;
      return (b.online - a.online) || (ca - cb) || (b.rate - a.rate);
    });
    return list.slice(0, 8);
  }
  function liveGrid() {
    return livePeople().map(function (p, i) {
      var s = statusOf(p, i), first = p.name.split(' ');
      var short = first[0] + (first[1] ? ' ' + first[1][0] + '.' : '');
      return '<article class="lp-card" style="animation-delay:' + (i * 0.04) + 's"><div class="lp-banner"></div>' +
        '<div class="lp-body"><div class="lp-av"><img src="' + CD.avatar(p) + '" alt="' + E(p.name) + ', ' + E(p.country) + '" width="52" height="52" loading="lazy"><i class="lp-dot' + (p.online ? '' : ' off') + '"></i></div>' +
        '<div class="lp-info"><div class="lp-name">' + E(short) + '</div><span class="lp-flag">' + p.flag + ' ' + (CC[p.country] || E(p.country)) + '</span>' +
        '<div class="lp-status ' + s + '"><i></i>' + STATUS_TXT[s] + '</div></div></div>' +
        '<div class="lp-want"><span title="' + E(p.wants) + '">' + E(p.wants) + '</span><b>' + CD.money(p.rate) + '</b></div>' +
        '<div class="lp-actions"><button class="go" data-chat="' + p.id + '">Chat</button><button class="view" data-view="' + p.id + '">Profile</button></div></article>';
    }).join('');
  }

  /* ---------- payout ticker ---------- */
  var TICKS = [['Aisha M.', '$34.50', 'M-Pesa'], ['John K.', '$18.00', 'Bank'], ['Fatima B.', '$62.00', 'MoMo'], ['Emeka O.', '$27.50', 'Airtel Money'], ['Grace N.', '$45.00', 'M-Pesa'], ['David A.', '$89.00', 'Bank'], ['Amina S.', '$21.00', 'MoMo'], ['Kweku T.', '$53.50', 'M-Pesa'], ['Brian M.', '$71.00', 'Bank'], ['Lydia K.', '$38.00', 'Airtel Money']];
  function ticker() {
    if (document.getElementById('ticker')) return;
    var all = TICKS.concat(TICKS).map(function (t) {
      return '<div class="t-item"><span class="t-check"><svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg></span><strong>' + t[0] + '</strong> withdrew <span class="t-amt">' + t[1] + '</span> · ' + t[2] + '</div>';
    }).join('');
    var el = document.createElement('div'); el.className = 'ticker'; el.id = 'ticker'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="ticker-track">' + all + '</div>';
    document.body.appendChild(el);
  }

  /* ---------- page ---------- */
  function render() {
    var st = CD.stats(), u = CD.state.user, on = u.status === 'available';
    var now = new Date();
    var convs = CD.sortedConversations().slice(0, 5);
    var ser = CD.series('daily'), weekTotal = ser.values.reduce(function (a, b) { return a + b; }, 0);
    var firstName = (u.username || 'there').trim().split(/\s+/)[0];

    root.innerHTML =
      /* hero */
      '<section class="hero-dash"><div class="hd-user"><span class="av"><img src="' + CD.userAvatar() + '" alt="Your photo"></span>' +
      '<div><div class="hero-badge"><i></i><span><b data-online-count>' + APP.onlineText() + '</b> foreigners online now</span></div>' +
      '<h2>Welcome back, <span class="hl">' + E(firstName) + '</span> 👋</h2>' +
      '<p class="sub">' + greeting() + (on ? '. You are online and ready to earn.' : '. You are offline. Switch on to keep earning.') + '</p></div></div>' +
      '<div class="hd-side"><span class="hd-date">' + now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</span>' +
      '<button class="chip' + (on ? '' : ' off') + '" id="dashStatus"><span class="sdot"></span>' + (on ? 'Available' : 'Unavailable') + '</button>' +
      '<a class="hero-cta" href="discover.html">Start chatting →</a></div></section>' +

      /* money */
      '<div class="section-title"><h3>Financial overview</h3></div>' +
      '<div class="grid cols-4">' + balanceCard(st) +
      stat('total', 'Total earnings', st.total, 'All time', 'trend') +
      stat('today', "Today's earnings", st.today, 'Since midnight', 'dollar') +
      stat('pending', 'Pending earnings', st.pending, 'Being reviewed', 'clock') + '</div>' +

      '<div class="section-title"><h3>Activity overview</h3></div>' +
      '<div class="grid cols-4">' + mini('chat', st.conversations, 'Total conversations') + mini('send', st.sent, 'Messages sent') + mini('down', st.received, 'Messages received') + mini('users', st.connected, 'People connected with') + '</div>' +

      /* chart + recent */
      '<div class="dash-grid"><section class="card"><div class="card-head"><h3>Weekly earnings</h3><a href="earnings.html" class="small"><b>Full report</b></a></div>' +
      '<div class="chart-total"><div><b>' + CD.money(weekTotal) + '</b><span>Last 7 days</span></div></div><div id="wk"></div></section>' +
      '<section class="card"><div class="card-head"><h3>Recent conversations</h3><a href="chats.html" class="small"><b>Open chats</b></a></div><div class="recent">' +
      (convs.length ? convs.map(function (x) {
        var ps = CD.partnerStats(x.pid);
        return '<a class="row" href="chats.html?with=' + x.pid + '">' + APP.avatar(x.p, 46) + '<div class="mid"><b>' + E(x.p.name) + (x.c.unread ? ' <span class="unread">' + x.c.unread + '</span>' : '') + '</b><div class="small muted">' + x.p.flag + ' ' + E(x.p.country) + '</div><div class="last">' + (x.last ? (x.last.from === 'me' ? 'You: ' : '') + E(x.last.text) : 'No messages yet') + '</div></div>' +
          '<div class="end"><span>' + (x.last ? CD.listTime(x.last.ts) : '') + '</span><span class="earn">' + CD.money(ps.earned) + '</span></div></a>';
      }).join('') : '<div class="empty"><h4>No conversations yet</h4>Start chatting with someone below.</div>') + '</div></section></div>' +

      /* live foreigners */
      '<div class="section-title"><h3>Online now <span class="live-green">· <span data-online-count>' + APP.onlineText() + '</span></span></h3><a href="discover.html"><b>See all people</b></a></div>' +
            '<div class="live-grid" id="liveGrid">' + liveGrid() + '</div>' +
      '<a class="more-link" href="discover.html">Browse all people →</a>' +

      /* how it works */
      '<div class="section-title"><h3>How it works</h3></div>' +
      '<div class="steps">' +
      '<div class="step-card"><div class="step-num">1</div><h4>Pick a person</h4><p>Choose someone whose topic you can help with.</p></div>' +
      '<div class="step-card"><div class="step-num">2</div><h4>Chat and earn</h4><p>Every meaningful message earns you money.</p></div>' +
      '<div class="step-card"><div class="step-num">3</div><h4>Withdraw</h4><p>Cash out once you reach ' + CD.money(CD.MIN_WITHDRAW) + '.</p></div></div>' +

      /* whatsapp */
      '<a class="wa-banner" href="' + WA_URL + '" target="_blank" rel="noopener"><div class="wa-left"><div class="wa-icon">💬</div><div><div class="wa-title">Join our WhatsApp Channel</div></div></div><span class="wa-btn">Join Now</span></a>';

    APP.paintOnline();
    APP.barChart(document.getElementById('wk'), ser.labels, ser.values, true);
    document.getElementById('dashStatus').onclick = function () {
      u.status = on ? 'unavailable' : 'available'; CD.save();
      APP.toast('You are now marked as ' + (on ? 'Unavailable' : 'Available') + '.', 'success');
    };
  }

  render();
  ticker();
  document.addEventListener('cd:change', render);

  /* every 20 s a few people switch between "typing…" and "Looking to talk", like the landing page */
  setInterval(function () {
    if (document.hidden) return;
    var g = document.getElementById('liveGrid'); if (!g) return;
    CD.PROFILES.forEach(function (p) { if (p.online && flip[p.id] && Math.random() < 0.4) flip[p.id] = flip[p.id] === 'typing' ? 'looking' : 'typing'; });
    g.innerHTML = liveGrid();
  }, 20000);
})();
