# The live Apps Script (read-only record)

Project «مشروع بلا عنوان», one file `الرمز.gs`, one time-driven trigger on `checkBookings` every ten minutes,
last run 22 December 2026 00:54 EET, error rate 0%. Read from the editor on 22 December 2026 at 01:02 EET.
Keys and the invite secret are redacted here; the running copy has them. This file exists so nobody has to
guess what is live before touching it.

Two projects are in play inside this one script:

- `checkBookings` reads **ayadati-halan** (production), clinic `pilot-clinic-1`, and emails `speedupmohamed08@gmail.com`.
- The invite-mail functions read **calm-plate-hkm2h**, the preview project the app itself talks to.

```javascript
// Ayadati booking alerts. Sends a short email when a new booking appears. No patient name or phone is read into the email.
var API_KEY = '<FIREBASE_WEB_API_KEY>';
var PROJECT = 'ayadati-halan';
var CLINIC = 'pilot-clinic-1';
var ALERT_USER = 'alerts@ayadati.app';
var TO = 'speedupmohamed08@gmail.com';
var MAX_PER_RUN = 20;

function checkBookings() {
  var props = PropertiesService.getScriptProperties();
  var pw = props.getProperty('ALERT_PW');
  if (!pw) { throw new Error('ALERT_PW is not set'); }
  var last = props.getProperty('LAST_TS');
  if (!last) { props.setProperty('LAST_TS', String(Date.now())); return; }

  var login = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + API_KEY, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ email: ALERT_USER, password: pw, returnSecureToken: true })
  });
  if (login.getResponseCode() !== 200) { throw new Error('sign-in failed: ' + login.getResponseCode()); }
  var token = JSON.parse(login.getContentText()).idToken;

  var url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/clinics/' + CLINIC + ':runQuery';
  var res = UrlFetchApp.fetch(url, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'bookings' }],
      where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN', value: { integerValue: String(last) } } },
      orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'ASCENDING' }],
      limit: MAX_PER_RUN } })
  });
  if (res.getResponseCode() !== 200) { throw new Error('query failed: ' + res.getResponseCode()); }
  var rows = JSON.parse(res.getContentText()).filter(function (r) { return r.document; });
  if (!rows.length) { return; }

  var lines = [];
  var newest = Number(last);
  rows.forEach(function (r) {
    var f = r.document.fields;
    var created = Number(f.createdAt.integerValue);
    if (created > newest) { newest = created; }
    var when = Utilities.formatDate(new Date(created), 'Africa/Cairo', 'yyyy-MM-dd HH:mm');
    lines.push('- Booked at ' + when + ' (Cairo time), visit date ' + (f.date ? f.date.stringValue : '?') +
      ', ' + (f.type ? f.type.stringValue : '?') + ', status ' + (f.status ? f.status.stringValue : '?'));
  });
  MailApp.sendEmail(TO, 'Ayadati Halan: ' + rows.length + ' new booking' + (rows.length > 1 ? 's' : ''),
    'Clinic: ' + CLINIC + '\n' + lines.join('\n') + '\n\nThis is an automatic alert. It contains no patient details.');
  props.setProperty('LAST_TS', String(newest));
}

function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('checkBookings').timeBased().everyMinutes(10).create();
}



// ── Invite mail for the reception team ─────────────────────────────────────
// The caller sends an invitation id, the shared secret and their own Firebase ID
// token. The recipient, the clinic and the link come from the invitation document;
// who may send is decided by the token, checked with Firebase and against the
// clinic's own membership. The secret alone authorizes nothing.
var INVITE_SECRET = '<INVITE_SECRET>';
var INVITE_KEY = '<INVITE_API_KEY>';
var INVITE_PROJECT = 'calm-plate-hkm2h';
var INVITE_DB = 'ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0';
var INVITE_APP = 'https://mostafagamerz800-cell.github.io/ayadati-preview/';
var INVITE_GAP_MS = 10 * 60 * 1000;
var INVITE_PER_HOUR = 30;

function inviteCreds_() {
  var p = PropertiesService.getScriptProperties();
  var user = String(p.getProperty('INVITE_USER') || '');
  var password = String(p.getProperty('INVITE_PW') || '');
  if (!user || !password) { throw new Error('invite credentials are not set'); }
  return { user: user, password: password };
}

function inviteToken_() {
  var c = inviteCreds_();
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + INVITE_KEY, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ email: c.user, password: c.password, returnSecureToken: true })
  });
  if (r.getResponseCode() !== 200) { throw new Error('invite sign-in failed: ' + r.getResponseCode()); }
  return JSON.parse(r.getContentText()).idToken;
}

// A token that is missing, malformed, expired or issued for another project comes back
// from Firebase without a user, and the request stops there.
function inviteCallerUid_(idToken) {
  if (!idToken) { return ''; }
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + INVITE_KEY, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ idToken: idToken })
  });
  if (r.getResponseCode() !== 200) { return ''; }
  var users = (JSON.parse(r.getContentText()) || {}).users || [];
  return users.length && users[0].localId ? String(users[0].localId) : '';
}

function inviteDoc_(token, collection, id) {
  var url = 'https://firestore.googleapis.com/v1/projects/' + INVITE_PROJECT + '/databases/' + INVITE_DB +
    '/documents/' + collection + '/' + encodeURIComponent(id);
  var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token } });
  if (r.getResponseCode() !== 200) { return null; }
  var f = (JSON.parse(r.getContentText()) || {}).fields || {};
  var out = {};
  for (var k in f) {
    if (!f.hasOwnProperty(k)) { continue; }
    out[k] = f[k].stringValue !== undefined ? f[k].stringValue : (f[k].integerValue !== undefined ? Number(f[k].integerValue) : '');
  }
  return out;
}

function inviteJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// One send per invitation per ten minutes, and thirty sends an hour at most.
function inviteBudget_(id) {
  var cache = CacheService.getScriptCache();
  var key = 'invite:' + id;
  if (cache.get(key)) { return 'too_soon'; }
  var props = PropertiesService.getScriptProperties();
  var hour = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyyMMddHH');
  var state = String(props.getProperty('INVITE_HOUR') || '');
  var parts = state.split(':');
  var count = parts[0] === hour ? Number(parts[1] || 0) : 0;
  if (count >= INVITE_PER_HOUR) { return 'hourly_limit'; }
  props.setProperty('INVITE_HOUR', hour + ':' + (count + 1));
  cache.put(key, '1', Math.floor(INVITE_GAP_MS / 1000));
  return 'ok';
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!INVITE_SECRET || body.secret !== INVITE_SECRET) {
      return inviteJson_({ ok: false, error: 'unauthorized' });
    }
    var id = String(body.id || '').trim();
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
      return inviteJson_({ ok: false, error: 'bad_request' });
    }
    var callerToken = String(body.token || '');
    if (!callerToken) {
      return inviteJson_({ ok: false, error: 'no_token' });
    }
    var callerUid = inviteCallerUid_(callerToken);
    if (!callerUid) {
      return inviteJson_({ ok: false, error: 'bad_token' });
    }
    var reader = inviteToken_();
    var invite = inviteDoc_(reader, 'receptionInvites', id);
    if (!invite || !invite.email || !invite.clinicId) {
      return inviteJson_({ ok: false, error: 'not_found' });
    }
    if (invite.status !== 'pending') {
      return inviteJson_({ ok: false, error: 'not_pending' });
    }
    // Staff of this clinic only. The membership is read with the caller's own token, so
    // Firestore itself decides that the document is theirs to read.
    var member = inviteDoc_(callerToken, 'clinics/' + invite.clinicId + '/members', callerUid);
    if (!member || (member.role !== 'doctor' && member.role !== 'receptionist')) {
      return inviteJson_({ ok: false, error: 'not_staff' });
    }
    var clinic = inviteDoc_(reader, 'clinicDirectory', invite.clinicId);
    var clinicName = clinic && clinic.name ? clinic.name : 'العيادة';
    var link = INVITE_APP + '#/invite-reception/' + id;
    var budget = inviteBudget_(id);
    if (budget !== 'ok') {
      return inviteJson_({ ok: false, error: budget });
    }
    var subject = 'دعوة للانضمام إلى فريق الاستقبال في «عيادتي حالًا»';
    var text = 'السلام عليكم ورحمة الله وبركاته،\n\n'
      + 'تدعوكم ' + clinicName + ' للانضمام إلى فريق الاستقبال على «عيادتي حالًا».\n\n'
      + 'افتحوا الرابط التالي، وسجّلوا بالبريد الإلكتروني نفسه الذي وصلتكم عليه هذه الدعوة:\n'
      + link + '\n\n'
      + 'الدعوة خاصة بكم، وإن كان لكم حساب فسجّلوا الدخول به دون كلمة مرور جديدة.\n\n'
      + 'عيادتي حالًا';
    MailApp.sendEmail({ to: invite.email, subject: subject, body: text, name: 'عيادتي حالًا' });
    return inviteJson_({ ok: true });
  } catch (err) {
    return inviteJson_({ ok: false, error: String((err && err.message) || err) });
  }
}

```
