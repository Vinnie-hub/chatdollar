/* My Earnings – stats, chart (daily/weekly/monthly) and filterable history */
(function () {
  'use strict';
  var E = APP.esc, view = 'daily', range = 'all', shown = 15;
  var $ = function (id) { return document.getElementById(id); };

  function stat(label, v, sub, ico, hero) {
    return '<div class="card stat' + (hero ? ' hero' : '') + '"><div class="lbl"><span class="ico">' + APP.icon(ico) + '</span>' + label + '</div><div class="val">' + CD.money(v) + '</div><div class="sub">' + sub + '</div></div>';
  }
  function renderStats() {
    var s = CD.stats();
    $('stats').innerHTML = stat('Total earnings', s.total, 'All time', 'trend', true) + stat('Available balance', s.available, 'Ready to withdraw', 'wallet') +
      stat('Pending earnings', s.pending, 'Being reviewed', 'clock') + stat('Withdrawn amount', s.withdrawn, s.pendingWithdrawals ? CD.money(s.pendingWithdrawals) + ' in progress' : 'Completed payouts', 'card');
  }
  function renderChart() {
    var d = CD.series(view), tot = d.values.reduce(function (a, b) { return a + b; }, 0);
    var best = Math.max.apply(null, d.values), label = { daily: 'Last 7 days', weekly: 'Last 8 weeks', monthly: 'Last 6 months' }[view];
    $('chartSum').innerHTML = '<div><b>' + CD.money(tot) + '</b><span>' + label + '</span></div><div><b>' + CD.money(best) + '</b><span>Best ' + { daily: 'day', weekly: 'week', monthly: 'month' }[view] + '</span></div>';
    APP.barChart($('chart'), d.labels, d.values, view === 'daily');
  }
  function renderHistory() {
    var rows = CD.earningsRows(range), total = rows.reduce(function (a, r) { return a + r.amount; }, 0), qty = rows.reduce(function (a, r) { return a + r.qty; }, 0);
    $('histSum').textContent = qty + ' qualifying messages · ' + CD.money(total) + ' earned';
    if (!rows.length) { $('hist').innerHTML = '<div class="empty"><h4>No earnings in this period</h4>Send qualifying messages in My Chats to start earning.</div>'; return; }
    var part = rows.slice(0, shown);
    $('hist').innerHTML = '<div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Conversation partner</th><th>Activity</th><th class="num">Qualifying messages</th><th class="num">Amount earned</th><th>Status</th></tr></thead><tbody>' +
      part.map(function (r) {
        var p = CD.profile(r.pid);
        return '<tr><td>' + CD.date(r.ts) + '<div class="muted small">' + CD.time(r.ts) + '</div></td><td><div class="cell-user">' + (p ? APP.avatar(p, 36, false) : '') + '<div><b>' + E(p ? p.name : 'Unknown') + '</b><span class="muted small">' + (p ? p.flag + ' ' + E(p.country) : '') + '</span></div></div></td>' +
          '<td>' + E(p ? p.wants : '') + '</td><td class="num">' + r.qty + '</td><td class="num pos">' + CD.money(r.amount, { sign: true }) + '</td><td>' + APP.statusBadge(r.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      (rows.length > shown ? '<div class="more-row"><button class="btn ghost" id="more">Show more (' + (rows.length - shown) + ' left)</button></div>' : '');
    var m = $('more'); if (m) m.onclick = function () { shown += 15; renderHistory(); };
  }
  function seg(id, attr, cb) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $(id).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      cb(b.getAttribute(attr));
    });
  }
  seg('viewSeg', 'data-v', function (v) { view = v; renderChart(); });
  seg('rangeSeg', 'data-r', function (r) { range = r; shown = 15; renderHistory(); });
  function all() { renderStats(); renderChart(); renderHistory(); }
  all();
  document.addEventListener('cd:change', all);
})();
