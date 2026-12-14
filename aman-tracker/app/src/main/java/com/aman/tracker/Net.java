package com.aman.tracker;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class Net {
  /** خطاف للاختبار المعزول فقط — بيتفعّل بس لو الاختبار حطّه، ومفيش أي شبكة ساعتها */
  public interface Hook { String post(String fn, String body) throws Exception; }
  public static Hook hook = null;

  // القيم بتيجي من إعدادات البناء المحلية (مش متسجلة في الريبو) — مكان واحد بس للمشروع والمفتاح
  public static String BASE = BuildConfig.SB_URL + "/rest/v1/rpc/";
  public static String KEY = BuildConfig.SB_KEY;

  public static String post(String fn, String body) throws Exception {
    if (hook != null) return hook.post(fn, body);
    HttpURLConnection c = (HttpURLConnection) new URL(BASE + fn).openConnection();
    c.setRequestMethod("POST");
    c.setRequestProperty("apikey", KEY);
    c.setRequestProperty("Content-Type", "application/json");
    c.setDoOutput(true);
    c.setConnectTimeout(20000);
    c.setReadTimeout(20000);
    OutputStream os = c.getOutputStream();
    os.write(body.getBytes("UTF-8"));
    os.flush();
    os.close();
    int code = c.getResponseCode();
    InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream();
    ByteArrayOutputStream bo = new ByteArrayOutputStream();
    byte[] buf = new byte[4096];
    int n;
    while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
    in.close();
    String s = bo.toString("UTF-8");
    if (code >= 400) {
      try { return "ERR:" + new org.json.JSONObject(s).optString("message", s); }
      catch (Exception e) { return "ERR:" + s; }
    }
    return s;
  }
}
