/* The patient hears about the clinic's reply.
   A conversation is read by the patient and the clinic, and nobody else — including the
   notification worker, which cannot read messages at all. So the clinic's own side drops one
   queue row when it answers, exactly as the patient's side does when they write: the worker
   reads the row, reaches that patient's devices and marks it handled. The row carries no
   words, only which conversation and when.

   Runs on the doctors' site only, and only for an account that belongs to a clinic. */
(function () {
  if (window.__ayaReplyAlerts) return;
  window.__ayaReplyAlerts = 1;
  if ((location.hostname || '').indexOf('doctors.') !== 0) return;

  var startedAt = Date.now();
  var seen = {};

  (async function () {
    try {
      var mods = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
      ]);
      var appMod = mods[0], authMod = mods[1], fsMod = mods[2];
      var cfg = {
        apiKey: 'AIzaSyD8ugMGKT2g-Z2tOBvIKHim7R-FwLaU0Xo',
        authDomain: 'login.ayadatihalan.com',
        projectId: 'ayadati-halan-site',
        appId: '1:198592345670:web:bfb5edfb1e3ed00a683c47'
      };
      var app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(cfg);
      var auth = authMod.getAuth(app);
      var db = fsMod.getFirestore(app);

      authMod.onAuthStateChanged(auth, async function (user) {
        if (!user) return;
        var pointer = null;
        try {
          var p = await fsMod.getDoc(fsMod.doc(db, 'users', user.uid));
          pointer = p.exists() ? p.data() : null;
        } catch (e) { return; }
        if (!pointer || !pointer.clinicId) return;
        if (pointer.role !== 'doctor' && pointer.role !== 'receptionist') return;
        var cid = pointer.clinicId;

        fsMod.onSnapshot(
          fsMod.query(fsMod.collection(db, 'clinics', cid, 'threads'),
            fsMod.orderBy('lastMessageAt', 'desc'), fsMod.limit(20)),
          function (snap) {
            snap.docChanges().forEach(function (ch) {
              if (ch.type === 'removed') return;
              var d = ch.doc.data();
              if (!d || !d.lastMessageAt || d.lastMessageAt < startedAt - 60000) return;
              var tid = ch.doc.id;
              (async function () {
                try {
                  var q = await fsMod.getDocs(fsMod.query(
                    fsMod.collection(db, 'clinics', cid, 'threads', tid, 'messages'),
                    fsMod.orderBy('createdAt', 'desc'), fsMod.limit(1)));
                  var m = q.docs[0];
                  if (!m) return;
                  var v = m.data();
                  if (v.senderRole !== 'clinic') return;
                  var id = tid + '_' + v.createdAt;
                  if (seen[id]) return;
                  seen[id] = 1;
                  await fsMod.setDoc(fsMod.doc(db, 'alerts', id), {
                    clinicId: cid, threadId: tid, kind: 'reply',
                    createdAt: v.createdAt, status: 'new', handledAt: null
                  });
                } catch (e) {}
              })();
            });
          });
      });
    } catch (e) {}
  })();
})();
