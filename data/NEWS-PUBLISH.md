# مسار نشر الأخبار (١٨ ديسمبر ٢٠٢٦)

## الشكل النهائي
- الدالة: `public.news_publish(p_token text, p_items jsonb)` → `{added, skipped, total}`
  - `SECURITY DEFINER`، `search_path = public, private`
  - التوكن في `private.news_publish_tokens` (الـschema مش مكشوف، `revoke all` من anon/authenticated)
  - توكن غلط → 401 `invalid publish token`
  - تكرار بالـ`id` بيتعدّى مش بيتكتب
  - بيكتب على `public_kv` مفتاح `abuelhamd_news` (نفس مفتاح التطبيق)
  - شكل العنصر: `id, img, tag, body, date, title`
- الصور: bucket `news` (قراءة عامة)، الرفع مسموح للـanon/authenticated على `bucket_id='news'` بس
- حد الحجم: `file_size_limit = 2097152` (٢ ميجا) و`allowed_mime_types = jpeg/png/webp` — الرفع الأكبر بيرجع 413

## مؤقت — لازم يتقفل بعدين
سياسة الرفع على bucket `news` مفتوحة لأي حد معاه مفتاح anon (والمفتاح مكشوف جوه التطبيق).
ده **مؤقت** لأن وكيل الأخبار بيرفع بمفتاح anon. التوكن بيحمي قايمة الأخبار، مش الصور.

**البديل الأنضف لما يتعمل:** دالة RPC بالتوكن ترفع الصورة بنفسها (أو ترجّع signed upload URL)، وبعدها تتشال سياسة الـanon من على الـbucket.

## طريقة النشر
1. ارفع الصور على `news/<id>/img1.jpg` بمفتاح anon
2. `POST /rest/v1/rpc/news_publish` بـ`{"p_token":"…","p_items":[{...}]}`
