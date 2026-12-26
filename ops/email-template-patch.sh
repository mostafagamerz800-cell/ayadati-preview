#!/bin/bash
set -e
TOKEN=$(gcloud auth print-access-token)
curl -s -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: ayadati-halan-site" "https://identitytoolkit.googleapis.com/admin/v2/projects/ayadati-halan-site/config" -o /tmp/cfg.json
python3 - <<'PYEOF'
import json
sub = 'تأكيد بريدك في «عيادتي حالًا»'
body = '<p>مرحبًا %DISPLAY_NAME%،</p><p>افتح الرابط التالي لتأكيد بريدك الإلكتروني في «عيادتي حالًا»:</p><p><a href="%LINK%">تأكيد البريد الإلكتروني</a></p><p>إن لم تكن أنت من أنشأ هذا الحساب، يمكنك تجاهل هذه الرسالة، ولن يتغيّر شيء في حسابك.</p><p>عيادتي حالًا</p>'
d = json.load(open('/tmp/cfg.json'))
n = d['notification']
e = n['sendEmail']['verifyEmail']
e['subject'] = sub
e['body'] = body
e['bodyFormat'] = 'HTML'
json.dump(n, open('/tmp/patch.json','w'), ensure_ascii=False)
print('patch bytes', len(open('/tmp/patch.json','rb').read()))
PYEOF
curl -s -X PATCH -H "Authorization: Bearer $TOKEN" -H 'x-goog-user-project: ayadati-halan-site' -H 'Content-Type: application/json' --data-binary @/tmp/patch.json 'https://identitytoolkit.googleapis.com/admin/v2/projects/ayadati-halan-site/config?updateMask=notification.sendEmail' -o /tmp/resp.json
head -c 400 /tmp/resp.json
