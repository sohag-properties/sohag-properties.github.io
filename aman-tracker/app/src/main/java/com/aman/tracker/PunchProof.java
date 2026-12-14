package com.aman.tracker;

/**
 * إثبات إن ضغطة الحضور/الانصراف الحالية هي اللي اتحفظت — مش بصمة قديمة من نفس اليوم.
 * القواعد:
 *  - مفيش إيصال من السيرفر = لسه محتاج تأكيد (مش نجاح).
 *  - الإيصال لازم يكون لنفس الحساب ونفس نوع الإجراء.
 *  - لو رقم السجل/الوقت مش أحدث من آخر حالة شافها أمان قبل الضغط = تكرار، مش نجاح.
 *  - لو وقت الحفظ أقدم من وقت الضغط (بهامش توقيت) = قديم، مش نجاح.
 */
public final class PunchProof {
  public static final long SKEW_MS = 60_000L;
  public static final String OK = "OK";
  public static final String PENDING = "PENDING";
  public static final String DUPLICATE = "DUPLICATE";
  public static final String STALE = "STALE";
  public static final String MISMATCH = "MISMATCH";

  private PunchProof() { }

  public static String check(long pressAtMs, Long lastSeenAtMs, String wantKind, long wantUser,
                             String gotKind, long gotUser, Long gotAtMs) {
    if (gotAtMs == null) return PENDING;
    if (wantKind == null || gotKind == null || !wantKind.equals(gotKind)) return MISMATCH;
    if (gotUser != wantUser) return MISMATCH;
    if (lastSeenAtMs != null && gotAtMs <= lastSeenAtMs) return DUPLICATE;
    if (gotAtMs < pressAtMs - SKEW_MS) return STALE;
    return OK;
  }
}
