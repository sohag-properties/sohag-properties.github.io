// sohag-push-send — بيبعت Web Push لمشتركي قسم سوهاج بس.
// الأسرار المطلوبة (في مشروع Supabase، مش في الريبو):
//   VAPID_PUBLIC, VAPID_PRIVATE, VAPID_SUBJECT (mailto:...)
// الاستخدام: POST {} (كل المشتركين) أو { "post_id": "...", "title": "...", "body": "..." }
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC")!;
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE")!;
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") ?? "mailto:admin@sohag-properties.github.io";
const PUSH_KEY = Deno.env.get("PUSH_KEY") ?? "";

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

const J = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return J({ ok: false, err: "method" }, 405);
  /* حماية: أي نداء لازم معاه مفتاح سري في الهيدر — من غير كده 401.
     من غير الشرط ده أي حد عنده اللينك يقدر يبعت إشعار لكل المشتركين. */
  const got = req.headers.get("x-push-key") ?? "";
  if (!PUSH_KEY || got.length !== PUSH_KEY.length || ![...got].every((c, i) => c === PUSH_KEY[i])) {
    return J({ ok: false, err: "unauthorized" }, 401);
  }
  let body: any = {};
  try { body = await req.json(); } catch (_) { body = {}; }

  const sb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data: subs, error } = await sb.from("sohag_push_subs").select("id,endpoint,p256dh,auth");
  if (error) return J({ ok: false, err: "db", msg: error.message, code: error.code }, 500);

  const payload = JSON.stringify({
    title: body.title || "قسم سوهاج — إعلان جديد",
    body: body.body || "فيه إعلان جديد اتنشر على قسم سوهاج",
    post_id: body.post_id || null,
    url: body.url || "/"
  });

  let sent = 0, gone = 0, failed = 0;
  const dead: number[] = [];
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
      sent++;
    } catch (e: any) {
      const code = e?.statusCode;
      if (code === 404 || code === 410) { dead.push(s.id); gone++; }
      else failed++;
    }
  }
  if (dead.length) await sb.from("sohag_push_subs").delete().in("id", dead);
  return J({ ok: true, total: (subs ?? []).length, sent, gone, failed });
});
