/* Transaction history – earnings and withdrawals together */
(function () {
  'use strict';
  var E = APP.esc, type = 'all', q = '', shown = 20;
  var $ = function (id) { return document.getElementById(id); };
  function match(t) {
    if (type === 'earning' && t.type !== 'earning') return false;
    if (type === 'withdrawal' && t.type !== 'withdrawal') return false;
    if (type === 'pending' && ['Pending', 'Processing'].indexOf(t.status) === -1) return false;
    if (type === 'completed' && t.status !== 'Completed') return false;
    if (q && (t.id + ' ' + t.desc).toLowerCase().indexOf(q) === -1) return false;
    return true;
  }
  function render() {
    var list = CD.transactions().filter(match);
    var net = list.reduce(function (a, t) { return a + (t.status === 'Rejected' ? 0 : t.amount); }, 0);
    $('tSum').textContent = list.length + ' transactions · net ' + CD.money(net, { sign: true });
    if (!list.length) { $('tx').innerHTML = '<div class="card empty"><h4>No transactions found</h4>Try a different filter or search.</div>'; return; }
    $('tx').innerHTML = '<div class="table-wrap"><table class="tbl"><thead><tr><th>Type</th><th>Transaction ID</th><th>Date</th><th>Description</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' +
      list.slice(0, shown).map(function (t) {
        var earn = t.type === 'earning';
        return '<tr><td><span class="tx-ico ' + t.type + '" title="' + (earn ? 'Conversation earning' : 'Withdrawal') + '">' + APP.icon(earn ? 'down' : 'up') + '</span></td><td><b>' + t.id + '</b></td><td>' + CD.date(t.ts) + '<div class="muted small">' + CD.time(t.ts) + '</div></td><td>' + E(t.desc) + '</td>' +
          '<td class="num ' + (t.status === 'Rejected' ? 'muted' : earn ? 'pos' : 'neg') + '">' + CD.money(t.amount, { sign: true }) + '</td><td>' + APP.statusBadge(t.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (list.length > shown ? '<div class="more-row"><button class="btn ghost" id="more">Show more (' + (list.length - shown) + ' left)</button></div>' : '');
    var m = $('more'); if (m) m.onclick = function () { shown += 20; render(); };
  }
  $('typeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $('typeSeg').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    type = b.getAttribute('data-t'); shown = 20; render();
  });
  $('tq').addEventListener('input', function () { q = this.value.trim().toLowerCase(); shown = 20; render(); });
  render();
  document.addEventListener('cd:change', render);
})();
