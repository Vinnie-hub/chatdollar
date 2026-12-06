/* My Profile – edit the registered (African) user's details */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var COUNTRIES = CD.COUNTRIES.map(function (c) { return c.name; }).concat(['Other country']);
  var user = CD.state.user, langs, interests, pendingPhoto = null;

  $('country').innerHTML = COUNTRIES.map(function (c) { return '<option>' + c + '</option>'; }).join('');

  function fillForm() {
    user = CD.state.user; pendingPhoto = null;
    $('username').value = user.username; $('phone').value = user.phone; $('email').value = user.email;
    $('country').value = COUNTRIES.indexOf(user.country) === -1 ? 'Other country' : user.country;
    $('bio').value = user.bio || ''; $('bioCount').textContent = $('bio').value.length;
    langs = APP.tagInput($('langs'), user.languages); interests = APP.tagInput($('interests'), user.interests);
    ['fU', 'fP', 'fE'].forEach(function (f) { $(f).classList.remove('error'); });
    renderSide();
  }
  function renderSide() {
    $('pAv').src = pendingPhoto || CD.userAvatar();
    $('pName').textContent = user.username; $('pCountry').textContent = user.country + ' · Visibility: ' + ({ public: 'Everyone', connections: 'Connections only', hidden: 'Hidden' }[CD.state.settings.visibility] || 'Everyone');
    var on = user.status === 'available';
    $('avYes').classList.toggle('on', on); $('avNo').classList.toggle('on', !on);
    $('photoRm').hidden = !user.photo && !pendingPhoto;
  }

  $('bio').addEventListener('input', function () { $('bioCount').textContent = this.value.length; });
  $('avYes').onclick = function () { user.status = 'available'; CD.save(); renderSide(); APP.toast('You are now Available.', 'success'); };
  $('avNo').onclick = function () { user.status = 'unavailable'; CD.save(); renderSide(); APP.toast('You are now Unavailable.', 'success'); };

  $('photoBtn').onclick = function () { $('photoIn').click(); };
  $('photoIn').onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { APP.toast('Please choose an image file.', 'error'); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 256, cv = document.createElement('canvas'); cv.width = cv.height = size;
        var s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2;
        cv.getContext('2d').drawImage(img, sx, sy, s, s, 0, 0, size, size);
        pendingPhoto = cv.toDataURL('image/jpeg', 0.85); renderSide(); APP.toast('Photo ready – press Save changes.', 'info');
      };
      img.onerror = function () { APP.toast('That image could not be read.', 'error'); };
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  };
  $('photoRm').onclick = function () { pendingPhoto = null; user.photo = ''; CD.save(); renderSide(); APP.toast('Photo removed.', 'info'); };

  function check(fid, id, fn) {
    var msg = fn($(id).value), f = $(fid); f.classList.toggle('error', !!msg); f.querySelector('.err').textContent = msg; return !msg;
  }
  $('pForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = check('fU', 'username', CD.validate.username), b = check('fP', 'phone', CD.validate.phone), c = check('fE', 'email', CD.validate.emailMsg);
    if (!(a && b && c)) { APP.toast('Please fix the highlighted fields.', 'error'); return; }
    user.username = $('username').value.trim(); user.phone = $('phone').value.trim(); user.email = $('email').value.trim();
    user.country = $('country').value; user.bio = $('bio').value.trim();
    user.languages = langs.get(); user.interests = interests.get();
    if (pendingPhoto) { user.photo = pendingPhoto; pendingPhoto = null; }
    CD.save(); fillForm(); APP.toast('Profile saved.', 'success');
  });
  $('pCancel').onclick = function () { fillForm(); APP.toast('Changes discarded.', 'info'); };
  fillForm();
})();
