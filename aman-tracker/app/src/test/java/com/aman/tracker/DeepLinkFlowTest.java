package com.aman.tracker;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowAlertDialog;

import java.util.ArrayList;
import java.util.List;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 30)
public class DeepLinkFlowTest {
  private final List<String> calls = new ArrayList<>();
  private String reply;

  @Before public void setUp() {
    calls.clear();
    Net.hook = (fn, body) -> {
      calls.add(fn + " " + body);
      if ("aman_crm_att_punch".equals(fn)) return reply;
      if ("aman_crm_att_me".equals(fn)) return "{\"office\":\"المقر\",\"radius\":300,\"dist\":8,\"inside\":true,\"today\":null}";
      return "{\"ok\":true}";
    };
  }
  @After public void tearDown() { Net.hook = null; }

  /** بيحط التوكن في نفس المخزن اللي التطبيق بيقرا منه (بدون أي تعديل في كود التطبيق) */
  private void seed(MainActivity a) throws Exception {
    java.lang.reflect.Field f = MainActivity.class.getDeclaredField("sp");
    f.setAccessible(true);
    android.content.SharedPreferences sp = (android.content.SharedPreferences) f.get(a);
    sp.edit().putString("token", "test-token-1234567890").apply();
  }
  private void loc(Context c, double lat, double lon) {
    LocationManager lm = (LocationManager) c.getSystemService(Context.LOCATION_SERVICE);
    Location l = new Location(LocationManager.GPS_PROVIDER);
    l.setLatitude(lat); l.setLongitude(lon); l.setAccuracy(8f); l.setTime(System.currentTimeMillis());
    shadowOf(lm).setLastKnownLocation(LocationManager.GPS_PROVIDER, l);
    shadowOf(lm).setLastKnownLocation(LocationManager.NETWORK_PROVIDER, l);
  }
  private Intent link(String kind, String op) {
    return new Intent(Intent.ACTION_VIEW, Uri.parse("amantest://punch?kind=" + kind + "&op=" + op));
  }
  private ActivityController<MainActivity> openWithToken(String kind, String op) throws Exception {
    ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup();
    seed(c.get());
    c.get().onNewIntent(link(kind, op));
    shadowOf(Looper.getMainLooper()).idle();
    return c;
  }
  private String punchBody() {
    for (String c : calls) if (c.startsWith("aman_crm_att_punch")) return c;
    return "";
  }
  private String text(View v) {
    StringBuilder sb = new StringBuilder();
    if (v instanceof TextView) sb.append(((TextView) v).getText()).append('\n');
    if (v instanceof ViewGroup) {
      ViewGroup g = (ViewGroup) v;
      for (int i = 0; i < g.getChildCount(); i++) sb.append(text(g.getChildAt(i)));
    }
    return sb.toString();
  }
  private void tap(ActivityController<MainActivity> c) {
    AlertDialog d = ShadowAlertDialog.getLatestAlertDialog();
    assertNotNull("لازم يظهر تأكيد قبل أي تسجيل", d);
    d.getButton(AlertDialog.BUTTON_POSITIVE).performClick();
    shadowOf(Looper.getMainLooper()).idle();
  }

  @Test public void openingLinkDoesNotPunch() throws Exception {
    ActivityController<MainActivity> c = openWithToken("in", "op00000001");
    assertNotNull("لازم يطلب تأكيد", ShadowAlertDialog.getLatestAlertDialog());
    assertTrue("مفيش نداء تسجيل بمجرد فتح الرابط", punchBody().isEmpty());
    c.close();
  }

  @Test public void confirmSavesAndShowsConfirmation() throws Exception {
    reply = "{\"ok\":true,\"duplicate\":false,\"op_id\":\"op00000002\",\"attendance_id\":41,\"at\":\"2026-12-12T09:12:03+02:00\",\"dist\":8,\"msg\":\"تم تسجيل الحضور — المسافة من المكتب 8 م\"}";
    ActivityController<MainActivity> c = openWithToken("in", "op00000002");
    loc(c.get(), 26.4391439, 31.6654633);
    tap(c);
    assertTrue("المعرّف لازم يتبعت", punchBody().contains("op00000002"));
    assertTrue("نوع الإجراء لازم يتبعت", punchBody().contains("in"));
    assertTrue(text(c.get().getWindow().getDecorView()).contains("تم تسجيل الحضور"));
    c.close();
  }

  @Test public void rejectionNeverShowsSuccess() throws Exception {
    reply = "ERR:أنت برّه نطاق المكتب — المسافة 1200 م والمسموح 300 م";
    ActivityController<MainActivity> c = openWithToken("in", "op00000003");
    loc(c.get(), 30.0444, 31.2357);
    tap(c);
    String t = text(c.get().getWindow().getDecorView());
    assertTrue(t.contains("برّه نطاق المكتب"));
    assertTrue("ماينفعش يظهر نجاح", !t.contains("تم تسجيل الحضور"));
    c.close();
  }

  @Test public void duplicateOpShowsSameResult() throws Exception {
    reply = "{\"ok\":true,\"duplicate\":true,\"op_id\":\"op00000004\",\"attendance_id\":41,\"at\":\"2026-12-12T09:12:03+02:00\",\"dist\":8,\"msg\":\"تم تسجيل الحضور — المسافة من المكتب 8 م\"}";
    ActivityController<MainActivity> c = openWithToken("in", "op00000004");
    loc(c.get(), 26.4391439, 31.6654633);
    tap(c);
    assertTrue(punchBody().contains("op00000004"));
    assertTrue(text(c.get().getWindow().getDecorView()).contains("تم تسجيل الحضور"));
    c.close();
  }
}
