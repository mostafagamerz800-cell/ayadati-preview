/* Clinic tools: a discreet way into the screen controller from the pages a clinic uses,
   and the removal of the Arabic/English pill.

   The button only appears for a real sign-in whose account belongs to a clinic, and only on
   #/doctor, #/dashboard and #/reception. The app hands every visitor an anonymous session so the
   directory and booking work without an account; the security rules treat that as signed out
   (signed() excludes sign_in_provider == 'anonymous'), and so does this file. On a sign-in
   screen, for a visitor, or for a patient it is not there at all.
   Loaded after the app; deleting this file and its tag puts the app back exactly as it was. */
(function () {
  var CONTROLLER = '/controller.html';
  var PROJECT = 'ayadati-halan-site';
  var ROUTES = ['#/doctor', '#/dashboard', '#/reception'];
  var BTN_ID = 'clinic-screen-tools';
  var cache = {};   // uid -> true / false

  function route() {
    var h = location.hash || '';
    for (var i = 0; i < ROUTES.length; i++) if (h.indexOf(ROUTES[i]) === 0) return ROUTES[i];
    return '';
  }

  // Says what the last pass decided, so the state can be checked from outside without guessing.
  function mark(reason) {
    try { document.documentElement.setAttribute('data-clinic-tools', reason); } catch (e) {}
  }

  // A real sign-in, not the visitor session the app creates for everyone. The stored Firebase user
  // carries isAnonymous and providerData; either one can tell the two apart, so both are checked.
  function session() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('firebase:authUser:') !== 0) continue;
        var v = JSON.parse(localStorage.getItem(k) || 'null');
        if (!v || !v.uid) continue;
        if (v.isAnonymous) continue;
        var p = v.providerData || [];
        if (!p.length) continue;
        var sts = v.stsTokenManager || {};
        if (!sts.accessToken) continue;
        if (sts.expirationTime && Number(sts.expirationTime) < Date.now()) continue;
        return { uid: v.uid, token: sts.accessToken };
      }
    } catch (e) {}
    return null;
  }

  // Does this account belong to a clinic? Fail closed: only a document that names a clinic counts.
  function hasClinic(s, done) {
    if (cache[s.uid] === true || cache[s.uid] === false) return done(cache[s.uid]);
    var url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT +
      '/databases/(default)/documents/users/' + encodeURIComponent(s.uid);
    fetch(url, { headers: { Authorization: 'Bearer ' + s.token } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (doc) {
        var id = doc && doc.fields && doc.fields.clinicId && doc.fields.clinicId.stringValue;
        cache[s.uid] = !!id;
        done(!!id);
      })
      .catch(function () { done(false); });    // cannot prove it, so no button; retried on the next tick
  }

  function killLang() {
    var el = document.getElementById('pf-lang-toggle');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    var others = document.querySelectorAll('[data-lang-toggle]');
    for (var i = 0; i < others.length; i++) if (others[i].parentNode) others[i].parentNode.removeChild(others[i]);
  }

  function removeButton() {
    var b = document.getElementById(BTN_ID);
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  function addButton() {
    if (document.getElementById(BTN_ID)) return;
    var a = document.createElement('a');
    a.id = BTN_ID;
    a.href = CONTROLLER;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'شاشة العيادة';
    a.setAttribute('dir', 'rtl');
    a.setAttribute('style', [
      'position:fixed', 'inset-inline-start:14px', 'bottom:96px', 'z-index:8400',
      'display:inline-flex', 'align-items:center', 'gap:6px',
      'padding:10px 14px', 'border-radius:999px',
      'background:#103931', 'color:#f4efe2', 'text-decoration:none',
      'font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif',
      'font-size:.82rem', 'font-weight:600', 'box-shadow:0 6px 18px rgba(16,57,49,.28)'
    ].join(';'));
    document.body.appendChild(a);
  }

  // The modular SDK keeps its session in IndexedDB, the older one in localStorage. Both are
  // checked so the button does not depend on which build is on the page.
  function sessionIdb(done) {
    try {
      var rq = indexedDB.open('firebaseLocalStorageDb');
      rq.onerror = function () { done(null); };
      rq.onsuccess = function () {
        try {
          var db = rq.result;
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) return done(null);
          var g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAll();
          g.onsuccess = function () {
            var rows = g.result || [];
            for (var i = 0; i < rows.length; i++) {
              var v = rows[i] && rows[i].value;
              if (!v || !v.uid || v.isAnonymous) continue;
              var sts = v.stsTokenManager || {};
              if (!sts.accessToken) continue;
              if (sts.expirationTime && Number(sts.expirationTime) < Date.now()) continue;
              return done({ uid: v.uid, token: sts.accessToken });
            }
            done(null);
          };
          g.onerror = function () { done(null); };
        } catch (e) { done(null); }
      };
    } catch (e) { done(null); }
  }

  function sync() {
    killLang();
    if (!route()) { removeButton(); mark('off-route'); return; }
    var s = session();
    if (s) {
      hasClinic(s, function (ok) {
        if (ok) { addButton(); mark('clinic'); }
        else { removeButton(); mark('no-clinic'); }
      });
      return;
    }
    sessionIdb(function (s2) {
      if (!s2) { removeButton(); mark('no-session'); return; }
      hasClinic(s2, function (ok) {
        if (ok) { addButton(); mark('clinic'); }
        else { removeButton(); mark('no-clinic'); }
      });
    });
  }

  window.addEventListener('hashchange', function () { setTimeout(sync, 60); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(sync, 400); });
  setTimeout(sync, 1200);
  setInterval(sync, 2500);                        // signing in and out happens without a route change

  // The observer only keeps the language pill from coming back. Whether the button belongs is
  // decided by sync(), which knows how to read the session this build actually uses.
  var obs = new MutationObserver(function () { killLang(); });
  obs.observe(document.body, { childList: true, subtree: true });
})();
