package com.aman.tracker;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.junit.Assume.assumeTrue;

import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 30)
public class AttendanceFlowTest {

  private static String prop(String k) {
    String v = System.getProperty(k);
    return v == null ? "" : v.trim();
  }

  private static String mask(String s) {
    if (s == null) return "null";
    int i = s.indexOf("\"token\"");
    if (i < 0) return s;
    int j = s.indexOf('"', i + 10);
    return s.substring(0, i) + "\"token\":\"<محجوب>" + (j < 0 ? "" : s.substring(j + 1));
  }

  @Test
  public void fullFlow() throws Exception {
    // الشاشة لازم تفتح دايماً، حتى من غير بيانات اختبار
    ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup();
    MainActivity a = c.get();
    assertNotNull("MainActivity فتحت", a);
    System.out.println("[1] شاشة الدخول فتحت من غير انهيار: OK");

    String url = prop("amanTestUrl");
    String key = prop("amanTestKey");
    String user = prop("amanTestUser");
    String pass = prop("amanTestPass");
    assumeTrue("مفيش حساب اختبار — تم تخطي نداءات الشبكة", !url.isEmpty() && !user.isEmpty());

    Net.BASE = url.replaceAll("/+$", "") + "/rest/v1/rpc/";
    Net.KEY = key;

    JSONObject o = new JSONObject();
    o.put("p_username", user);
    o.put("p_password", pass);
    String r = Net.post("aman_crm_login", o.toString());
    System.out.println("[2] رد الدخول: " + mask(r));
    String token = new JSONObject(r).optString("token", "");
    assertTrue("الدخول رجّع توكن", token.length() > 20);

    JSONObject p1 = new JSONObject();
    p1.put("p_token", token);
    p1.put("p_kind", "in");
    p1.put("p_lat", 26.4391439);
    p1.put("p_lon", 31.6654633);
    p1.put("p_acc", 8);
    String in = Net.post("aman_crm_att_punch", p1.toString());
    System.out.println("[3] punch من إحداثيات المقر: " + in);
    assertTrue("الحضور من المقر نجح", in.contains("تم تسجيل الحضور"));

    JSONObject p2 = new JSONObject();
    p2.put("p_token", token);
    p2.put("p_kind", "out");
    p2.put("p_lat", 30.0444);
    p2.put("p_lon", 31.2357);
    p2.put("p_acc", 20);
    String out = Net.post("aman_crm_att_punch", p2.toString());
    System.out.println("[4] punch من إحداثيات بعيدة: " + out);
    assertTrue("الرفض جاي من السيرفر", out.startsWith("ERR:") && out.contains("برّه نطاق المكتب"));
  }
}
