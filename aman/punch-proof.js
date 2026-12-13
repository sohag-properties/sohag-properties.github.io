/* إثبات ضغطة الحضور/الانصراف — نفس قواعد نسخة التطبيق (PunchProof.java) */
(function (g) {
  var SKEW = 60000;
  function check(pressAtMs, lastSeenAtMs, wantKind, wantUser, gotKind, gotUser, gotAtMs) {
    if (gotAtMs == null) return 'PENDING';
    if (!wantKind || !gotKind || wantKind !== gotKind) return 'MISMATCH';
    if (Number(gotUser) !== Number(wantUser)) return 'MISMATCH';
    if (lastSeenAtMs != null && Number(gotAtMs) <= Number(lastSeenAtMs)) return 'DUPLICATE';
    if (Number(gotAtMs) < Number(pressAtMs) - SKEW) return 'STALE';
    return 'OK';
  }
  g.PunchProof = { check: check, SKEW: SKEW, OK: 'OK', PENDING: 'PENDING', DUPLICATE: 'DUPLICATE', STALE: 'STALE', MISMATCH: 'MISMATCH' };
})(typeof window !== 'undefined' ? window : globalThis);
