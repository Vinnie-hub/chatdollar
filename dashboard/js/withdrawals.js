/* Withdrawals – validated, simulated payout requests */
(function () {
  'use strict';
  var E = APP.esc, $ = function (id) { return document.getElementById(id); };
  var CFG = {
    'M-Pesa': { label: 'M-Pesa phone number', ph: '+254 712 345 678', type: 'tel' },
    'Bank transfer': { label: 'Account number', ph: '0123456789', type: 'text' },
    'PayPal': { label: 'PayPal email address', ph: 'you@example.com', type: 'email' }
  };
  function method() { return document.querySelector('input[name="method"]:checked').value; }

  function setErr(fieldId, msg) {
    var f = $(fieldId); f.classList.toggle('error', !!msg); f.querySelector('.err').textContent = msg || '';
  }
  function clearErrs() { ['fAmount', 'fMethod', 'fBank', 'fAccount'].forEach(function (f) { setErr(f, ''); }); }

  function renderBalance() {
    var s = CD.stats();
    $('balCard').innerHTML = '<h3 style="margin-bottom:14px">Your balance</h3><div class="stat hero card" style="margin-bottom:14px"><div class="lbl">Available balance</div><div class="val">' + CD.money(s.available) + '</div><div class="sub">Minimum withdrawal ' + CD.money(CD.MIN_WITHDRAW) + '</div></div>' +
      '<div class="settings-row"><span>Pending withdrawals</span><b>' + CD.money(s.pendingWithdrawals) + '</b></div><div class="settings-row"><span>Total withdrawn</span><b>' + CD.money(s.withdrawn) + '</b></div><div class="settings-row"><span>Pending earnings</span><b>' + CD.money(s.pending) + '</b></div>' +
      '<button class="btn ghost block" id="maxBtn" style="margin-top:14px"' + (s.available < CD.MIN_WITHDRAW ? ' disabled' : '') + '>Withdraw full balance</button>';
    $('amountHint').textContent = 'Available: ' + CD.money(s.available) + ' · Minimum: ' + CD.money(CD.MIN_WITHDRAW) + (CD.state.settings.currency !== 'USD' ? ' (enter the amount in USD)' : '');
    var mb = $('maxBtn'); if (mb) mb.onclick = function () { $('amount').value = s.available.toFixed(2); $('amount').focus(); };
  }
  function renderHistory() {
    var list = CD.state.withdrawals.slice().sort(function (a, b) { return b.ts - a.ts; });
    $('wHist').innerHTML = list.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Reference</th><th class="num">Amount</th><th>Payment method</th><th>Account details</th><th>Status</th></tr></thead><tbody>' +
      list.map(function (w) {
        return '<tr><td>' + CD.date(w.ts) + '<div class="muted small">' + CD.time(w.ts) + '</div></td><td>' + w.id + '</td><td class="num">' + CD.money(w.amount) + '</td><td>' + E(w.method) + '</td><td>' + E(w.account) + '</td><td>' + APP.statusBadge(w.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="card empty"><h4>No withdrawals yet</h4>Your payout requests will appear here.</div>';
  }
  function updateMethod() {
    var m = method(), c = CFG[m];
    $('accountLbl').textContent = c.label; $('account').placeholder = c.ph; $('account').type = c.type === 'email' ? 'email' : 'text';
    $('fBank').hidden = m !== 'Bank transfer'; clearErrs();
  }
  document.querySelectorAll('input[name="method"]').forEach(function (r) { r.addEventListener('change', updateMethod); });

  $('wForm').addEventListener('submit', function (e) {
    e.preventDefault(); clearErrs();
    var amtUSD = parseFloat($('amount').value);
    var res = CD.withdraw({ amount: amtUSD, method: method(), account: $('account').value, bank: $('bank').value });
    if (!res.ok) {
      var map = { amount: 'fAmount', method: 'fMethod', bank: 'fBank', account: 'fAccount' };
      setErr(map[res.field] || 'fAmount', res.error);
      APP.toast(res.error, 'error'); var el = $(res.field); if (el) el.focus(); return;
    }
    $('wForm').reset(); updateMethod();
    APP.toast('Withdrawal of ' + CD.money(res.withdrawal.amount) + ' requested via ' + res.withdrawal.method + '.', 'success');
  });
  $('amount').addEventListener('input', function () { setErr('fAmount', ''); });

  function all() { renderBalance(); renderHistory(); }
  updateMethod(); all();
  document.addEventListener('cd:change', all);
})();
