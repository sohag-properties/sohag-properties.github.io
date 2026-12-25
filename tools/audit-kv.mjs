#!/usr/bin/env node
/* فحص أنواع مفاتيح public_kv (وقراءة app_kv لو فيه توكن).
   التشغيل:  node tools/audit-kv.mjs
   مع app_kv: SUPABASE_TOKEN_FILE=/path/to/token node tools/audit-kv.mjs
   بيطبع جدول: المفتاح · النوع · المتوقع · الحكم، وبيخرج بكود 1 لو فيه أي مخالفة. */
import fs from 'node:fs';

const URL = 'https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1';
const KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';

// المتوقع لكل مفتاح: array أو object. أي مفتاح مش هنا بيتطبع كـ"غير معروف" للمراجعة.
const EXPECT = {
  abuelhamd_malls: 'array',
  abuelhamd_malls_sale: 'array',
  abuelhamd_news: 'array',
  abuelhamd_properties: 'array',
  abuelhamd_properties_public: 'array',
  abuelhamd_properties_slim: 'array',
  abuelhamd_properties_stage: 'array',
  abuelhamd_hidden_sections: 'object',
  abuelhamd_catalog: 'object',
  abuelhamd_taxonomy: 'object',
  abuelhamd_prices: 'object',
  sections: 'array',
};

const typeOf = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;

async function read(table, token) {
  const r = await fetch(`${URL}/${table}?select=key,value`, {
    headers: { apikey: KEY, Authorization: 'Bearer ' + (token || KEY) },
  });
  if (!r.ok) return { error: `${r.status} ${(await r.text()).slice(0, 120)}` };
  return { rows: await r.json() };
}

const token = process.env.SUPABASE_TOKEN_FILE ? fs.readFileSync(process.env.SUPABASE_TOKEN_FILE, 'utf8').trim() : null;
const pub = await read('public_kv');
if (pub.error) { console.log('public_kv: ERROR', pub.error); process.exit(2); }
const app = token ? await read('app_kv', token) : null;
const appMap = new Map((app?.rows || []).map(r => [r.key, r.value]));
const keys = [...new Set([...pub.rows.map(r => r.key), ...(app?.rows || []).map(r => r.key)])].sort();

let bad = 0;
console.log('key'.padEnd(38), 'public'.padEnd(9), 'app'.padEnd(9), 'expected'.padEnd(9), 'verdict');
for (const k of keys) {
  const pv = pub.rows.find(r => r.key === k)?.value;
  const pt = pv === undefined ? '-' : typeOf(pv);
  const at = app ? (appMap.has(k) ? typeOf(appMap.get(k)) : '-') : 'n/a';
  const exp = EXPECT[k] || '?';
  let verdict = 'ok';
  if (exp === '?') verdict = 'unmapped';
  else if (pt !== '-' && pt !== exp) { verdict = 'BAD public'; bad++; }
  if (at !== 'n/a' && at !== '-' && exp !== '?' && at !== exp) { verdict = (verdict === 'ok' ? '' : verdict + ' + ') + 'BAD app'; bad++; }
  console.log(k.padEnd(38), pt.padEnd(9), String(at).padEnd(9), exp.padEnd(9), verdict);
}
console.log(`\n${keys.length} keys · ${bad} type violations`);
process.exit(bad ? 1 : 0);
