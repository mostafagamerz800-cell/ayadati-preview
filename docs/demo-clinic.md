# عيادة تجريبية للعرض (بدل اسم المالك)

الطلب: عيادة وهمية باسم طبيب مصري واقعي واسم عيادة محايد، تظهر في دليل الأطباء، بتخصص عادي ومواعيد ومدة كشف حقيقية وسعر كشف. لا تُلمس عيادة المالك.

## ما يجب كتابته في مشروع المعاينة calm-plate-hkm2h، قاعدة ai-studio-remixremixayadat-…

1. `clinics/<id>` — الحقول: id, name, doctorName, specialtyId, slotMinutes, openFrom, openTo, pricePiastres, status:'active', verificationStatus:'approved', verified:true, ownerUid, address, governorate, center, monthKey, monthCount:0, createdAt, updatedAt.
2. `clinicDirectory/<id>` — نفس بطاقة العرض العامة: id, name, address, doctorName, specialtyId, specialtyCustom, slotMinutes, openFrom, openTo, pricePiastres, governorate, center, updatedAt. (هذه هي التي تقرأها صفحة العيادة والنبذة.)
3. `doctorDirectory/<id>__<doctorId>` — بطاقة الدليل: id, clinicId, doctorId, doctorName, clinicName, specialtyId, specialtyCustom, address, openFrom, openTo, slotMinutes, pricePiastres, governorate, center. (هذه هي التي تبني قائمة الدليل.)

الشكل مأخوذ من دالة النشر في التطبيق `hD(e)` داخل index.html.

## اقتراح القيم
- الطبيب: «د. أحمد سامي» (أو بديل واقعي)
- العيادة: «عيادة النيل» — باطنة
- المواعيد: ٠٩:٠٠–١٧:٠٠، مدة الكشف ٢٠ دقيقة، سعر الكشف ٢٠٠ ج.م
- العنوان: «١٢ شارع التحرير، الدقي، الجيزة» / محافظة الجيزة

## الطريق
لا واجهة إدارة في التطبيق تُنشئ بطاقة دليل معتمدة، فالمسار هو وحدة تحكم Firebase للمشروع (الجلسة المحفوظة في المتصفح السحابي) وكتابة المستندات الثلاثة، ثم لقطة ٣٩٠px من `/index.html#/directory` تُظهر البطاقة.

## الحالة
لم يُنفّذ بعد.
