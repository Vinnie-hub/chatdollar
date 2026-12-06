/* Discover People – search + filters over the foreign profiles */
(function () {
  'use strict';
  var P = CD.PROFILES, E = APP.esc;
  function uniq(list) { return list.filter(function (v, i) { return list.indexOf(v) === i; }).sort(); }
  function fill(id, label, values) {
    document.getElementById(id).innerHTML = '<option value="">' + label + '</option>' + values.map(function (v) { return '<option>' + E(v) + '</option>'; }).join('');
  }
  fill('fCountry', 'All countries', uniq(P.map(function (p) { return p.country; })));
  fill('fActivity', 'All activities', uniq(P.map(function (p) { return p.category; })));
  var langs = []; P.forEach(function (p) { langs = langs.concat(p.langs); });
  fill('fLang', 'All languages', uniq(langs));

  var ids = ['q', 'fCountry', 'fActivity', 'fLang', 'fOnline', 'fRate'];
  function val(id) { return document.getElementById(id).value; }

  function render() {
    var q = val('q').trim().toLowerCase(), c = val('fCountry'), a = val('fActivity'), l = val('fLang'), o = val('fOnline'), r = val('fRate');
    var list = P.filter(function (p) {
      if (c && p.country !== c) return false;
      if (a && p.category !== a) return false;
      if (l && p.langs.indexOf(l) === -1) return false;
      if (o === 'on' && !p.online) return false;
      if (r === 'lo' && p.rate > 0.05) return false;
      if (r === 'mid' && (p.rate < 0.06 || p.rate > 0.07)) return false;
      if (r === 'hi' && p.rate < 0.08) return false;
      if (q) {
        var hay = [p.name, p.country, p.city, p.wants, p.activity, p.category, p.bio, p.langs.join(' '), p.activities.join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    document.getElementById('count').textContent = 'Showing ' + list.length + ' of ' + P.length + ' people';
    document.getElementById('results').innerHTML = list.length ? list.map(APP.profileCard).join('') :
      '<div class="card empty" style="grid-column:1/-1"><h4>No one matches those filters</h4>Try removing a filter or searching for something broader.</div>';
  }
  ids.forEach(function (id) { document.getElementById(id).addEventListener(id === 'q' ? 'input' : 'change', render); });
  document.getElementById('reset').onclick = function () { ids.forEach(function (id) { document.getElementById(id).value = ''; }); render(); APP.toast('Filters cleared.', 'info'); };
  render();
})();
