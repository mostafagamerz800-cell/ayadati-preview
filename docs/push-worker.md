# إرسال التذكيرات — العامل على Cloudflare

الطريق القديم (GitHub Actions) أُلغي. لا يوجد شيء يفعله صاحب الحساب على GitHub الآن:
لا مستودع، ولا ملف سير عمل، ولا أسرار هناك.

## السلسلة

1. Apps Script (مشروع «مشروع بلا عنوان»، الدالة `checkBookings`، كل عشر دقائق) يقرأ الحجوزات.
2. يكتب بريد التنبيه كما كان، ثم ينادي العامل على Cloudflare ليجانب البريد لا بدلًا منه.
3. العامل يوقّع رسالة Web Push واحدة بمفتاح VAPID ويرسلها إلى خدمة الدفع في جوجل.
4. عامل الخدمة في التطبيق (`sw.js`) يستقبلها ويعرض الإشعار بزرَّي «تأكيد الحضور» و«إلغاء الحجز».

## العامل

- العنوان: `https://ayadati-push.mostafagamerz800.workers.dev`
- `GET /` يعيد حالة التهيئة فقط (هل الأسرار موجودة)، ولا يعيد أي سر.
- `POST /push` يقبل رسالة واحدة. بلا رمز Bearer صحيح يرد `401` ولا يرسل شيئًا.
- الأسرار المشفّرة في العامل: `PUSH_TOKEN`، `VAPID_PRIVATE`، `VAPID_PUBLIC`، `VAPID_SUBJECT`.
- الشيفرة في المستودع: `worker/push.js` (وتُنشر بـ `wrangler deploy` من المجلد نفسه).

## الأسرار على الطرفين

الرمز `AYA_PUSH_TOKEN` موجود في مكانين فقط: سر مشفّر في العامل، وخاصية نصية في مشروع Apps
Script باسم `AYA_PUSH_TOKEN`. لا يظهر في محادثة ولا في مستودع. لتبديله: يُولَّد رمز جديد،
يُضبط في المكانين، فيتوقف القديم في الحال.

## إضافة Apps Script (تُضاف جانب الدالة القائمة، ولا تُغيّرها)

```javascript
var AYA_PUSH_URL = 'https://ayadati-push.mostafagamerz800.workers.dev/push';

function ayaProp_(k) {
  return PropertiesService.getScriptProperties().getProperty(k);
}

function ayaSendPush_(sub, msg) {
  var token = ayaProp_('AYA_PUSH_TOKEN');
  if (!token) throw new Error('AYA_PUSH_TOKEN is not set');
  var res = UrlFetchApp.fetch(AYA_PUSH_URL, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { authorization: 'Bearer ' + token },
    payload: JSON.stringify({
      subscription: sub,
      title: msg.title, body: msg.body, url: msg.url,
      tag: msg.tag, bookingId: msg.bookingId, kind: msg.kind
    })
  });
  var code = res.getResponseCode();
  var out = {};
  try { out = JSON.parse(res.getContentText()); } catch (e) { out = { raw: res.getContentText().slice(0, 120) }; }
  return { ok: code === 200 && out.ok === true, status: code, body: out };
}
```

## مستند الحالة (حتى لا يفشل الإرسال بصمت)

بعد كل دورة، يكتب Apps Script مستندًا واحدًا لكل عيادة:

`clinics/{clinicId}/status/push`

```
{
  lastAttemptAt: <Timestamp>,
  ok: <bool>,
  sent: <int>,
  failed: <int>,
  gone: <int>,        // اشتراكات ميتة حُذفت من devices
  error: <string>     // أقصر وصف ممكن، أو '' عند النجاح
}
```

تقرأه شاشة الطبيب وتقول بصراحة: «آخر إرسال نجح الساعة …» أو «تعذّر الإرسال آخر مرة (السبب)».
الكتابة تتم بصلاحية الخادم (Apps Script)، فقواعد Firestore تمنع أي كتابة من التطبيق على هذا المسار
وتسمح بالقراءة لطاقم العيادة فقط.
