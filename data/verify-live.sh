#!/usr/bin/env bash
# حارس النشر (١٦ ديسمبر): بعد كل نشر، بيتأكد إن الصفحة المخدومة فعلاً فيها العناصر الأساسية.
# الاستخدام:  bash data/verify-live.sh [base-url]
# لو أي عنصر ناقص بيرجع بكود ١ ويطبع اللي ناقص — يعني النشر يعتبر فاشل.
set -u
BASE="${1:-https://sohag-properties.github.io}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
fail=0

get() { curl -fsS --max-time 30 "$1" -o "$2" || { echo "✗ مش قادر أحمّل $1"; fail=1; return 1; }; }

IDX="$TMP/index.html"; PREM="$TMP/premium.js"; CHAT="$TMP/gold-chat.js"
get "$BASE/index.html" "$IDX" || true
get "$BASE/premium.js" "$PREM" || true
get "$BASE/gold-chat.js" "$CHAT" || true

need() { # need <file> <pattern> <label>
  if [ ! -s "$1" ]; then echo "✗ الملف ناقص: $1"; fail=1; return; fi
  if grep -qF -- "$2" "$1"; then echo "✓ $3"; else echo "✗ ناقص: $3  ($2)"; fail=1; fi
}

# ١) الصفحة الرئيسية
need "$IDX" 'SOHAG_BUILD="' 'الصفحة فيها رقم بيلد'
need "$IDX" 'premium.js?v=' 'الصفحة بتحمّل premium.js بإصدار'
need "$IDX" 'gold-chat.js?v=' 'الصفحة بتحمّل ملف الدردشة الذهبية'
need "$IDX" 'spAutoProfile' 'فتح البروفايل تلقائيًا'

# ٢) premium.js — كارت البروفايل وترتيبه جوه اللوحة
need "$PREM" 'window.pmProfileCard' 'كارت البروفايل موجود'
need "$PREM" 'pmProfileLoad' 'تحميل بيانات البروفايل'
need "$PREM" 'pmProfEdit' 'شاشة تعديل البيانات'
need "$PREM" 'prem_profile_save_full' 'حفظ الموبايل الأساسي'
need "$PREM" 'id="pmHeroAva"' 'هيدر البروفايل (مكان صورة المشترك)'
need "$PREM" 'pmOfferBook' 'زرار احجز العرض'
need "$PREM" 'pmProfileCard?window.pmProfileCard()' 'كارت البروفايل مُدرج جوه لوحة المشترك'
need "$PREM" 'كروت الدردشة الذهبية' 'بلوك الدردشة الذهبية جوه البروفايل'
need "$PREM" 'أسهمي' 'كارت أسهمي'
need "$PREM" 'عروضي' 'كارت عروضي'
need "$PREM" 'تعديل البيانات' 'زرار تعديل البيانات'

# ٣) الدردشة
need "$CHAT" 'goldChatOpen' 'الدردشة الذهبية'
need "$CHAT" 'notGold' 'حالة الحساب غير الذهبي'

# ٤) إملاء
if grep -qF 'النههاية' "$PREM" "$IDX" 2>/dev/null; then echo "✗ فيه «النههاية» في الملفات المنشورة"; fail=1; else echo "✓ مفيش «النههاية»"; fi

if [ "$fail" -ne 0 ]; then echo; echo "❌ فحص النشر فشل — النشر مش سليم"; exit 1; fi
echo; echo "✅ فحص النشر عدّى — كل العناصر الأساسية موجودة"
