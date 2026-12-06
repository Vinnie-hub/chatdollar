/* Settings – preferences that apply across the whole site */
(function () {
  'use strict';
  var E = APP.esc, root = document.getElementById('set');
  function row(title, sub, control) { return '<div class="settings-row"><div><b>' + title + '</b><small>' + sub + '</small></div>' + control + '</div>'; }
  function sw(key) { return '<label class="switch"><input type="checkbox" data-k="' + key + '"' + (CD.state.settings[key] ? ' checked' : '') + ' aria-label="toggle"><span></span></label>'; }
  function sel(key, opts) { return '<select class="input" data-k="' + key + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (CD.state.settings[key] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }

  root.innerHTML =
    '<div class="card" style="margin-bottom:16px"><h3>Notification preferences</h3>' +
    row('New message alerts', 'Pop-up when someone replies while you are on another page', sw('notifyMessages')) +
    row('Earning alerts', 'Pop-up each time a qualifying message earns money', sw('notifyEarnings')) +
    row('Withdrawal updates', 'Pop-up when a withdrawal is completed', sw('notifyWithdrawals')) + '</div>' +
    '<div class="card" style="margin-bottom:16px"><h3>Profile and availability</h3>' +
    row('Profile visibility', 'Who can see your profile', sel('visibility', [['public', 'Everyone'], ['connections', 'My connections only'], ['hidden', 'Hidden']])) +
    row('Always start as Available', 'Set your status to Available each time you open ChatDollar', sw('alwaysAvailable')) + '</div>' +
    '<div class="card" style="margin-bottom:16px"><h3>Display</h3>' +
    row('Currency display', 'Amounts are stored in USD and converted for display using fixed rates', sel('currency', Object.keys(CD.CURRENCIES).map(function (k) { return [k, k + ' – ' + CD.CURRENCIES[k].name]; }))) +
    row('Time format', 'Used for message and transaction times', sel('timeFormat', [['12h', '12-hour (3:45 PM)'], ['24h', '24-hour (15:45)']])) + '</div>' +
    '<div class="card" style="margin-bottom:16px"><h3>Account</h3>' +
    row('Signed in as', E(CD.state.user.email), '<a class="btn ghost sm" href="profile.html">Edit profile</a>') +
    row('Data', 'Restore sample conversations, earnings and withdrawals. Your profile and settings are kept.', '<button class="btn danger sm" id="resetBtn">Reset data</button>') +
    row('Start over', 'Erase everything on this device and return to the welcome page', '<button class="btn danger sm" id="wipeBtn">Clear all data</button>') + '</div>';

  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    CD.state.settings[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    CD.save(); APP.toast('Setting saved.', 'success');
    if (k === 'currency' || k === 'timeFormat') APP.refreshShell();
  });
  document.getElementById('resetBtn').onclick = function () {
    APP.confirmBox({ title: 'Reset data?', message: 'Conversations, earnings, connections and withdrawals go back to the original samples. Your profile and settings stay.', confirmText: 'Reset data', danger: true }).then(function (yes) {
      if (yes) { CD.reset(); APP.toast('Data restored.', 'success'); }
    });
  };
  document.getElementById('wipeBtn').onclick = function () {
    APP.confirmBox({ title: 'Clear all data?', message: 'This removes your details and all data from this browser.', confirmText: 'Clear everything', danger: true }).then(function (yes) {
      if (yes) { CD.clearAll(); location.href = 'index.html'; }
    });
  };
})();
