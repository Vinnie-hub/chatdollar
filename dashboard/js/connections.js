/* My Connections – add / remove people, start chats */
(function () {
  'use strict';
  var E = APP.esc;
  function card(p, mine) {
    return '<article class="card pcard"><div class="pcard-top">' + APP.avatar(p, 60) + '<div style="min-width:0"><h4>' + E(p.name) + '</h4><div class="country">' + p.flag + ' ' + E(p.country) + '</div>' + APP.statusText(p) + '</div></div>' +
      '<div class="want"><b>Activity</b>' + E(p.activity) + '</div>' +
      '<div class="pcard-foot"><span class="rate">' + CD.money(p.rate) + ' <small>/ qualifying msg</small></span><button class="btn ghost sm" data-view="' + p.id + '">View Profile</button></div>' +
      '<div class="pcard-actions"><button class="btn" data-chat="' + p.id + '">' + APP.icon('chat') + 'Start Chat</button>' +
      (mine ? '<button class="btn danger" data-connect="' + p.id + '">Remove</button>' : '<button class="btn ghost" data-connect="' + p.id + '">' + APP.icon('plus') + 'Add</button>') + '</div></article>';
  }
  function render() {
    var mine = CD.PROFILES.filter(function (p) { return CD.isConnected(p.id); });
    var other = CD.PROFILES.filter(function (p) { return !CD.isConnected(p.id); });
    document.getElementById('mine').innerHTML = mine.length ? mine.map(function (p) { return card(p, true); }).join('') :
      '<div class="card empty" style="grid-column:1/-1"><h4>No connections yet</h4>Add people below or start a chat from Discover.</div>';
    document.getElementById('suggest').innerHTML = other.length ? other.map(function (p) { return card(p, false); }).join('') :
      '<div class="card empty" style="grid-column:1/-1"><h4>You are connected with everyone</h4>Nice work!</div>';
  }
  render();
  document.addEventListener('cd:change', render);
})();
