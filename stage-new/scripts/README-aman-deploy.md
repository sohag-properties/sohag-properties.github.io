# نشر أمان — فصل اللايف عن الستيدج

- اللايف: `aman/index.html` — بيتغيّر بس بنشرة مقصودة بأمر صريح من صاحب العمل.
- الستيدج: `stage-crm-aman/index.html` — كل الشغل والتجارب هنا، ومستقل تمامًا عن اللايف.
- الباتشات بتتطبق على ملف الستيدج لوحده. ممنوع تعديل `aman/index.html` وأنا بجهّز ستيدج.

## قبل كل بوش
```
python3 scripts/aman_guard.py     # يرفض لو aman/index.html متغيّر من غير أمر نشر
```

## النشرة على اللايف (بعد كلمة صاحب العمل)
```
AMAN_LIVE_PUBLISH=1 python3 scripts/aman_publish_live.py <build-id>
AMAN_LIVE_PUBLISH=1 git push
```
وبعد البوش: تحقق من الرابط بكاش-باستر (الحجم + md5 + build id) قبل ما تعلن أي حاجة.

`githooks/pre-push` بيعمل نفس الفحص تلقائيًا لو الـhooks متفعّلة (`git config core.hooksPath .githooks`).
