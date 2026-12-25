import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT"), Deno.env.get("VAPID_PUBLIC"), Deno.env.get("VAPID_PRIVATE"));
const logRows = [];
async function flushLog() {
  if (!logRows.length) return;
  const rows = logRows.splice(0, logRows.length);
  try {
    await sb.from("push_log").insert(rows);
  } catch (_) {}
}
async function sendTo(subs, payload, kind = "listing") {
  let ok = 0, gone = 0, failed = 0;
  for (const s of subs ?? []){
    try {
      await webpush.sendNotification({
        endpoint: s.endpoint,
        keys: {
          p256dh: s.p256dh,
          auth: s.auth
        }
      }, JSON.stringify(payload), {
        TTL: 60 * 60 * 24,
        urgency: "high"
      });
      ok++;
      logRows.push({
        kind,
        ref: payload.id || null,
        endpoint_tail: String(s.endpoint).slice(-12),
        status: "ok",
        code: 201
      });
    } catch (e) {
      const code = e.statusCode;
      logRows.push({
        kind,
        ref: payload.id || null,
        endpoint_tail: String(s.endpoint).slice(-12),
        status: code === 404 || code === 410 ? "gone" : "failed",
        code: code || null,
        note: String(e.body || e.message || "").slice(0, 200)
      });
      if (code === 404 || code === 410) {
        gone++;
        await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
        await sb.from("demand_alerts").delete().eq("endpoint", s.endpoint);
      } else failed++;
    }
  }
  await flushLog();
  return {
    subs: subs?.length ?? 0,
    ok,
    gone,
    failed
  };
}
async function sendAll(payload) {
  const { data: subs } = await sb.from("push_subscriptions").select("endpoint,p256dh,auth");
  return sendTo(subs ?? [], payload);
}
function alertMatches(a, p) {
  if (a.category && a.category !== p.category) return false;
  if (a.location && !(p.location || "").includes(a.location)) return false;
  if (a.max_budget && (!(typeof p.totalPrice === "number") || p.totalPrice <= 0 || p.totalPrice > a.max_budget)) return false;
  return true;
}
/* ١٠٨٢ (كارت الإشعار): الجسم سطرين، أرقام عربية بفواصل، الموقع مرة واحدة، صورة العقار،
   والدوس يفتح الإعلان نفسه بدل الرئيسية. الحقول الجديدة بتروح للـSW، ولو الـSW القديم
   شغال عند حد لسه بيقرا body فمفيش كسر. */
function nAr(v) {
  return String(v == null ? "" : v).replace(/[0-9]/g, (d)=>"٠١٢٣٤٥٦٧٨٩"[+d]);
}
function nMoney(v) {
  const n = Number(v);
  if (!(n > 0)) return "";
  return Number(n).toLocaleString("ar-EG") + " ج.م";
}
function firstHttpImage(p) {
  const a = Array.isArray(p.images) ? p.images : [];
  for (const u of a) if (typeof u === "string" && /^https?:\/\//i.test(u)) return u;
  return "";
}
function adUrl(id) {
  const m = /(\d{6,})/.exec(String(id || ""));
  return m ? `./?sh_ad=${m[1]}` : "./";
}
function cardFor(p, matched) {
  const sub = String(p.subcategory || "").split("—")[0].trim();
  const loc = String(p.location || "").trim();
  const areaN = Number(p.area);
  const area = areaN > 0 ? nAr(areaN) + " م²" : "";
  const line1 = [sub ? sub + (loc ? " — " + loc : "") : (p.title || ""), area].filter(Boolean).join(" · ");
  const line2 = nMoney(p.totalPrice);
  const image = firstHttpImage(p);
  return {
    title: matched ? "🔔 عرض جديد مطابق لطلبك" : "عرض جديد في سوهاج الجديدة",
    body: `${p.title}${p.location ? " • " + p.location : ""}${line2 ? " • " + line2 : ""}`,
    line1,
    line2,
    image,
    url: adUrl(p.id),
    tag: (matched ? "alert-" : "listing-") + p.id,
    id: p.id
  };
}
function msgFor(p, matched) {
  return cardFor(p, matched);
}
// One-time retry: only endpoints with no ok row and no earlier retry row for that listing. Claims must be older than 2 minutes (so an invocation still sending is never duplicated).
async function retryPass() {
  const out = [];
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const older = new Date(Date.now() - 120 * 1000).toISOString();
    const { data: claims } = await sb.from("push_log").select("ref,at").eq("kind", "claim").gte("at", since).lte("at", older);
    for (const c of claims ?? []){
      const { data: done } = await sb.from("push_log").select("endpoint_tail,status,kind").eq("ref", c.ref).in("kind", [
        "listing",
        "listing_retry"
      ]);
      const okTails = new Set((done ?? []).filter((r)=>r.status === "ok" || r.status === "gone" || r.kind === "listing_retry").map((r)=>r.endpoint_tail));
      const { data: subs } = await sb.from("push_subscriptions").select("endpoint,p256dh,auth,created_at").lte("created_at", c.at);
      const todo = (subs ?? []).filter((x)=>!okTails.has(String(x.endpoint).slice(-12)));
      if (!todo.length) continue;
      const { data: kv } = await sb.from("app_kv").select("value").eq("key", "abuelhamd_properties").maybeSingle();
      const p = (Array.isArray(kv?.value) ? kv.value : []).find((x)=>x.id === c.ref);
      if (!p || p.hidden || p.sold) continue;
      let alerts = [];
      try {
        const { data: al } = await sb.from("demand_alerts").select("endpoint,category,location,max_budget");
        alerts = al ?? [];
      } catch (_) {}
      const m = new Set(alerts.filter((a)=>alertMatches(a, p)).map((a)=>a.endpoint));
      const mm = todo.filter((x)=>m.has(x.endpoint)), oo = todo.filter((x)=>!m.has(x.endpoint));
      if (mm.length) out.push(await sendTo(mm, msgFor(p, true), "listing_retry"));
      if (oo.length) out.push(await sendTo(oo, msgFor(p, false), "listing_retry"));
    }
  } catch (_) {}
  return out;
}
Deno.serve(async (req)=>{
  if (req.headers.get("x-push-secret") !== Deno.env.get("PUSH_SECRET")) return new Response("forbidden", {
    status: 403
  });
  const url = new URL(req.url);
  const retried = await retryPass();
  try {
    EdgeRuntime.waitUntil((async ()=>{
      await new Promise((r)=>setTimeout(r, 125000));
      await retryPass();
    })());
  } catch (_) {}
  if (url.searchParams.get("test") === "1") {
    const r = await sendAll({
      title: "سوهاج الجديدة",
      body: "تجربة إشعار: لو شفت الرسالة دي يبقى الإشعارات شغالة",
      url: "./",
      tag: "test-" + Date.now(),
      id: "test"
    });
    return Response.json(r);
  }
  const { data: kv, error: e1 } = await sb.from("app_kv").select("value").eq("key", "abuelhamd_properties").maybeSingle();
  if (url.searchParams.get("dbg") === "1") return Response.json({
    e1,
    t: typeof kv?.value,
    isArr: Array.isArray(kv?.value),
    keys: kv?.value && !Array.isArray(kv.value) ? Object.keys(kv.value).slice(0, 5) : null
  });
  const props = Array.isArray(kv?.value) ? kv.value : [];
  const { data: st } = await sb.from("push_state").select("seen,version").eq("id", 1).maybeSingle();
  if (!st) {
    await sb.from("push_state").insert({
      id: 1,
      seen: props.map((p)=>p.id),
      version: 1
    });
    return Response.json({
      seeded: props.length
    });
  }
  const seen = new Set(st.seen ?? []);
  const fresh = props.filter((p)=>!seen.has(p.id));
  if (!fresh.length) return Response.json({
    new: 0
  });
  const all = Array.from(new Set([
    ...seen,
    ...props.map((p)=>p.id)
  ]));
  const { data: claimed } = await sb.from("push_state").update({
    seen: all,
    version: st.version + 1
  }).eq("id", 1).eq("version", st.version).select("id");
  if (!claimed?.length) return Response.json({
    raced: true
  });
  const toSend = fresh.filter((p)=>!p.hidden && !p.sold);
  try {
    if (toSend.length) await sb.from("push_log").insert(toSend.map((p)=>({
        kind: "claim",
        ref: p.id,
        status: "claimed"
      })));
  } catch (_) {}
  const { data: subs } = await sb.from("push_subscriptions").select("endpoint,p256dh,auth");
  const allSubs = subs ?? [];
  let alerts = [];
  try {
    const { data: al } = await sb.from("demand_alerts").select("endpoint,category,location,max_budget");
    alerts = al ?? [];
  } catch (_) {
    alerts = [];
  }
  const results = [];
  for (const p of toSend){
    const matchedEndpoints = new Set(alerts.filter((a)=>alertMatches(a, p)).map((a)=>a.endpoint));
    const matchedSubs = allSubs.filter((s)=>matchedEndpoints.has(s.endpoint));
    const otherSubs = allSubs.filter((s)=>!matchedEndpoints.has(s.endpoint));
    if (matchedSubs.length) results.push(await sendTo(matchedSubs, cardFor(p, true)));
    if (otherSubs.length) results.push(await sendTo(otherSubs, cardFor(p, false)));
  }
  return Response.json({
    new: toSend.length,
    results
  });
});
