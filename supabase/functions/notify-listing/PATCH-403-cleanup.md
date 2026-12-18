# تنضيف صفوف 403 الميتة في إشعارات الويب — مقترح جاهز للنشر

**الحالة:** مقترح. **مش منشور.** النشر مستني قرار المالك/المطور الأول.

## المشكلة (بالدليل)

`supabase/functions/notify-listing/index.ts` سطر ٤٥:

```ts
if (code === 404 || code === 410) { gone++; await sb.from("push_subscriptions").delete()... }
```

- 404/410 (اشتراك ميت نهائيًا) بيتشال.
- **403 (مفتاح VAPID مختلف) بيفضل في الجدول للأبد** وبيتحاول مع كل إرسال. ده اللي كان بيخلي ٤٣ جهاز من ٥١ يرجّعوا 403.
- مفتاح الـVAPID اتصلّح في الواجهة (`stage-mock1/index.html:3452-3474` + `sohag.js:618` + إعادة اشتراك تلقائي)، لكن **الصفوف القديمة اللي اتعملت بالمفتاح القديم لسه في الجدول**، وكل إرسال بيحاول فيها من جديد.

## قاعدة التنضيف المقترحة

صف الاشتراك يتشال لما **يفشل بـ403 ثلاث مرات على مدى ٤٨ ساعة على الأقل**. قبل كده مفيش حذف، عشان أي عطل مؤقت في إعدادات المفتاح على السيرفر ما يمسحش كل المشتركين.

## التعديل ١ — ترحيل قاعدة البيانات (مرة واحدة)

```sql
alter table public.push_subscriptions
  add column if not exists fail403_count int not null default 0,
  add column if not exists fail403_first timestamptz;

create index if not exists push_subscriptions_fail403_idx
  on public.push_subscriptions (fail403_first)
  where fail403_count > 0;
```

## التعديل ٢ — داخل `sendTo` في `notify-listing/index.ts`

مكان البلوك الحالي (سطر ٤٥ وما بعده):

```ts
      if (code === 404 || code === 410) {
        gone++;
        await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
        await sb.from("demand_alerts").delete().eq("endpoint", s.endpoint);
      } else failed++;
```

يتغيّر لـ:

```ts
      if (code === 404 || code === 410) {
        gone++;
        await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
        await sb.from("demand_alerts").delete().eq("endpoint", s.endpoint);
      } else if (code === 403) {
        /* 403 = مفتاح VAPID مختلف. مش بنمسح فورًا: بنعدّ، ونمسح بعد ٣ محاولات
           على مدى ٤٨ ساعة على الأقل. */
        failed++;
        try {
          const { data: row } = await sb
            .from("push_subscriptions")
            .select("fail403_count,fail403_first")
            .eq("endpoint", s.endpoint)
            .maybeSingle();
          const first = row?.fail403_first ? Date.parse(row.fail403_first) : Date.now();
          const count = (row?.fail403_count || 0) + 1;
          const ageMs = Date.now() - first;
          if (count >= 3 && ageMs >= 48 * 60 * 60 * 1000) {
            await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
            await sb.from("demand_alerts").delete().eq("endpoint", s.endpoint);
            gone++;
          } else {
            await sb.from("push_subscriptions")
              .update({ fail403_count: count, fail403_first: new Date(first).toISOString() })
              .eq("endpoint", s.endpoint);
          }
        } catch (_) { /* العدّاد مش حرج: لو فشل، الإرسال يكمّل عادي */ }
      } else failed++;
```

## التعديل ٣ (اختياري) — تصفير العدّاد عند النجاح

لو الإرسال نجح لنفس الـendpoint بعد كده، يتصفّر العدّاد. في بلوك `ok++`:

```ts
      ok++;
      try {
        await sb.from("push_subscriptions")
          .update({ fail403_count: 0, fail403_first: null })
          .eq("endpoint", s.endpoint)
          .gt("fail403_count", 0);
      } catch (_) {}
```

## طريقة التحقق بعد النشر

1. `select count(*), min(fail403_first) from push_subscriptions where fail403_count > 0;` — لازم يبدأ يزيد بعد أول إرسال.
2. إرسال تجريبي، وبعدها نفس الاستعلام بعد ٤٨ ساعة: الصفوف القديمة اللي عدّادها ≥٣ المفروض تكون اختفت.
3. `select status, code, count(*) from push_log where created_at > now() - interval '1 day' group by 1,2;` — لازم `failed` مع `403` يقل مع الوقت.

## ملاحظة على النشر

الدالة بتتنشر على Supabase (مش GitHub Pages)، فلازم حد عنده صلاحية النشر. الترحيل (SQL) لازم يتنفذ **قبل** نشر الدالة، وإلا التحديث هيقع على أعمدة مش موجودة (البلوك كله داخل try/catch فمش هيوقف الإرسال، بس العدّاد مش هيشتغل).
