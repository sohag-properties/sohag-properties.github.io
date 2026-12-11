package com.aman.tracker;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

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

  private static final String USER = "client1";
  private static final String PASS = "123456";

  private static String mask(String s) {
    if (s == null) return "null";
    int i = s.indexOf("\"token\"");
    if (i < 0) return s;
    int j = s.indexOf('"', i + 10);
    return s.substring(0, i) + "\"token\":\"<محجوب>" + (j < 0 ? "" : s.substring(j + 1));
  }

  @Test
  public void fullFlow() throws Exception {
    ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup();
    MainActivity a = c.get();
    assertNotNull("MainActivity فتحت", a);
    System.out.println("[1] شاشة الدخول فتحت من غير انهيار: OK");

    JSONObject o = new JSONObject();
    o.put("p_username", USER);
    o.put("p_password", PASS);
    String r = Net.post("aman_crm_login", o.toString());
    System.out.println("[2] رد الدخول: " + mask(r));
    JSONObject j = new JSONObject(r);
    String token = j.optString("token", "");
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
