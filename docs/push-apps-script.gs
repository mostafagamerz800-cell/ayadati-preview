// ── Push reminders ────────────────────────────────────────────────────────
// Added beside checkBookings, not inside it: the email pass above is untouched.
// It runs on its own ten-minute trigger (setupPushTrigger, run once).
//
// What it does each run: signs in on the app's project as the sender account, finds
// confirmed bookings whose slot falls inside the clinic's reminder lead time, reads that
// patient's device ids and tokens one id at a time, sends one reminder through the
// Cloudflare Worker, and writes clinics/{clinic}/status/push so a refusal shows on the
// clinic's own screen instead of looking like a quiet day.
//
// The copy is generic on purpose: clinic and time only. No patient name, no specialty,
// no reason for the visit. Anyone holding the phone can read a lock screen.
var PUSH_URL = 'https://ayadati-push.mostafagamerz800.workers.dev/push';
var PUSH_API_KEY = 'AIzaSyBIDxmLw7IlaCZNnCtcD2uOq6wZIRGzP7A';
var PUSH_PROJECT = 'calm-plate-hkm2h';
var PUSH_DB = 'ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0';
var PUSH_APP = 'https://mostafagamerz800-cell.github.io/ayadati-preview/';
var PUSH_WINDOW_MS = 10 * 60 * 1000;

function pushProps_() { return PropertiesService.getScriptProperties(); }

function pushToken_() {
  var p = pushProps_();
  var user = String(p.getProperty('PUSH_USER') || '');
  var pw = String(p.getProperty('PUSH_PW') || '');
  if (!user || !pw) { throw new Error('PUSH_USER / PUSH_PW are not set'); }
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + PUSH_API_KEY, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ email: user, password: pw, returnSecureToken: true })
  });
  if (r.getResponseCode() !== 200) { throw new Error('push sign-in failed: ' + r.getResponseCode()); }
  return JSON.parse(r.getContentText()).idToken;
}

function pushBase_() {
  return 'https://firestore.googleapis.com/v1/projects/' + PUSH_PROJECT + '/databases/' + encodeURIComponent(PUSH_DB) + '/documents';
}

function pushGet_(path, token) {
  var r = UrlFetchApp.fetch(pushBase_() + '/' + path, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });
  if (r.getResponseCode() === 404) { return null; }
  if (r.getResponseCode() !== 200) { throw new Error('read ' + path + ' failed: ' + r.getResponseCode()); }
  return JSON.parse(r.getContentText());
}

function pushQuery_(clinic, fromMs, toMs, token) {
  var r = UrlFetchApp.fetch(pushBase_() + ':runQuery', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'bookings' }],
      where: { compositeFilter: { op: 'AND', filters: [
        { fieldFilter: { field: { fieldPath: 'slotAt' }, op: 'GREATER_THAN_OR_EQUAL', value: { integerValue: String(fromMs) } } },
        { fieldFilter: { field: { fieldPath: 'slotAt' }, op: 'LESS_THAN_OR_EQUAL', value: { integerValue: String(toMs) } } }
      ] } },
      limit: 50 } })
  });
  if (r.getResponseCode() !== 200) { throw new Error('query failed: ' + r.getResponseCode()); }
  return JSON.parse(r.getContentText()).filter(function (x) { return x.document; }).map(function (x) {
    var f = x.document.fields || {};
    return {
      id: x.document.name.split('/').pop(),
      slotAt: Number((f.slotAt || {}).integerValue || 0),
      status: (f.status || {}).stringValue || '',
      patientUid: (f.patientUid || {}).stringValue || ''
    };
  });
}

function pushSend_(subscription, msg) {
  var token = pushProps_().getProperty('PUSH_TOKEN');
  if (!token) { throw new Error('PUSH_TOKEN is not set'); }
  var r = UrlFetchApp.fetch(PUSH_URL, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { authorization: 'Bearer ' + token },
    payload: JSON.stringify({ subscription: subscription, title: msg.title, body: msg.body, url: msg.url, tag: msg.tag, bookingId: msg.bookingId, kind: msg.kind })
  });
  var code = r.getResponseCode();
  var out = {};
  try { out = JSON.parse(r.getContentText()); } catch (e) { out = {}; }
  return { ok: code === 200 && out.ok === true, status: code, error: String(out.error || '') };
}

function pushStatus_(clinic, body, token) {
  var path = 'clinics/' + clinic + '/status/push';
  var fields = {
    lastAttemptAt: { integerValue: String(Date.now()) },
    ok: { booleanValue: !!body.ok },
    sent: { integerValue: String(body.sent || 0) },
    failed: { integerValue: String(body.failed || 0) },
    gone: { integerValue: String(body.gone || 0) },
    error: { stringValue: String(body.error || '').slice(0, 140) }
  };
  var mask = Object.keys(fields).map(function (k) { return 'updateMask.fieldPaths=' + k; }).join('&');
  var r = UrlFetchApp.fetch(pushBase_() + '/' + path + '?' + mask, {
    method: 'patch', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ fields: fields })
  });
  return r.getResponseCode();
}

function pushReminders() {
  var props = pushProps_();
  var sent = {};
  try { sent = JSON.parse(props.getProperty('PUSH_SENT') || '{}'); } catch (e) { sent = {}; }
  var clinic = props.getProperty('PUSH_CLINIC') || '';
  if (!clinic) { throw new Error('PUSH_CLINIC is not set'); }

  var token = pushToken_();
  var clinicDoc = pushGet_('clinics/' + clinic, token);
  var lead = 60;
  if (clinicDoc && clinicDoc.fields && clinicDoc.fields.reminderLeadMinutes && clinicDoc.fields.reminderLeadMinutes.integerValue) {
    lead = Number(clinicDoc.fields.reminderLeadMinutes.integerValue);
  }
  var name = (clinicDoc && clinicDoc.fields && clinicDoc.fields.name && clinicDoc.fields.name.stringValue) || 'عيادتك';

  var now = Date.now();
  var from = now + lead * 60000 - PUSH_WINDOW_MS;
  var to = now + lead * 60000 + PUSH_WINDOW_MS;
  var rows = pushQuery_(clinic, from, to, token).filter(function (b) {
    return b.status === 'confirmed' && b.patientUid && !sent[b.id];
  });

  var out = { ok: true, sent: 0, failed: 0, gone: 0, error: '' };
  rows.forEach(function (b) {
    try {
      var index = pushGet_('devices/' + b.patientUid, token);
      var ids = (index && index.fields && index.fields.ids && index.fields.ids.mapValue && index.fields.ids.mapValue.fields) || {};
      var when = Utilities.formatDate(new Date(b.slotAt), 'Africa/Cairo', 'HH:mm');
      Object.keys(ids).forEach(function (id) {
        var row = pushGet_('devices/' + b.patientUid + '/tokens/' + id, token);
        var raw = row && row.fields && row.fields.token && row.fields.token.stringValue;
        if (!raw) { return; }
        var sub;
        try { sub = JSON.parse(raw); } catch (e) { return; }
        var res = pushSend_(sub, {
          title: 'تذكير بموعدك في ' + name,
          body: 'موعدك اليوم الساعة ' + when + '. اضغط لتأكيد الحضور.',
          url: PUSH_APP + '?v=push#/patient?confirm=' + encodeURIComponent(b.id) + '&clinic=' + encodeURIComponent(clinic),
          tag: 'rem-' + b.id,
          bookingId: b.id,
          kind: 'reminder'
        });
        if (res.ok) { out.sent++; sent[b.id] = now; }
        else if (res.error === 'gone') { out.gone++; sent[b.id] = now; }
        else { out.failed++; out.error = res.error || ('http ' + res.status); }
      });
    } catch (e) {
      out.failed++;
      out.error = String(e.message || e).slice(0, 120);
    }
  });

  // Keep the marker map small: drop entries older than two days.
  var keep = {};
  Object.keys(sent).forEach(function (k) { if (now - sent[k] < 2 * 86400000) { keep[k] = sent[k]; } });
  props.setProperty('PUSH_SENT', JSON.stringify(keep));

  out.ok = out.failed === 0;
  try { pushStatus_(clinic, out, token); } catch (e) { out.error = out.error || String(e.message || e); }
  Logger.log('pushReminders: ' + JSON.stringify(out));
  return out;
}

// Run once. Creates the ten-minute trigger for pushReminders and leaves checkBookings' own
// trigger exactly as it is.
function setupPushTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'pushReminders') { ScriptApp.deleteTrigger(t); }
  });
  ScriptApp.newTrigger('pushReminders').timeBased().everyMinutes(10).create();
}
