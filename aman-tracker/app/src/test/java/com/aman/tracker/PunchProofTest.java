package com.aman.tracker;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;
import org.junit.Test;

public class PunchProofTest {
  private static final long T0 = 1765571000000L; // لحظة الضغط
  private static final long MIN = 60_000L;

  @Test public void freshSaveIsOk() {
    assertEquals(PunchProof.OK, PunchProof.check(T0, null, "in", 6L, "in", 6L, T0 + 2000));
  }
  @Test public void rejectionAfterOldPunchIsNotSuccess() {
    // فيه بصمة قديمة النهارده (٣ ساعات قبل الضغط) والضغطة الجديدة اترفضت: مش نجاح
    String r = PunchProof.check(T0, T0 - 180 * MIN, "in", 6L, "in", 6L, T0 - 180 * MIN);
    assertNotEquals("الرفض بعد بصمة قديمة مينفعش يبقى نجاح", PunchProof.OK, r);
    assertEquals(PunchProof.DUPLICATE, r);
  }
  @Test public void returningWithoutSaveStaysPending() {
    assertEquals(PunchProof.PENDING, PunchProof.check(T0, null, "in", 6L, null, 0L, null));
  }
  @Test public void doubleTapIsDuplicateNotSuccess() {
    Long firstSave = T0 + 2000;
    assertEquals(PunchProof.DUPLICATE, PunchProof.check(T0 + 5000, firstSave, "in", 6L, "in", 6L, firstSave));
  }
  @Test public void otherAccountIsMismatch() {
    assertEquals(PunchProof.MISMATCH, PunchProof.check(T0, null, "in", 6L, "in", 17L, T0 + 2000));
  }
  @Test public void otherKindIsMismatch() {
    assertEquals(PunchProof.MISMATCH, PunchProof.check(T0, null, "in", 6L, "out", 6L, T0 + 2000));
  }
  @Test public void clockSkewWithinAMinuteStillOk() {
    assertEquals(PunchProof.OK, PunchProof.check(T0, null, "out", 6L, "out", 6L, T0 - 30_000));
  }
  @Test public void oldPunchSameDayWithoutPriorKnowledgeIsStillStale() {
    assertEquals(PunchProof.STALE, PunchProof.check(T0, null, "in", 6L, "in", 6L, T0 - 4 * 60 * MIN));
  }
}
