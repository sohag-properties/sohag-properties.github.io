package com.aman.tracker;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

public class MainActivity extends Activity {
  private SharedPreferences sp;
  private TextView status;
  private LinearLayout loginBox, mainBox;

  private interface LocCb { void got(Location l); }

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    sp = getSharedPreferences("aman", MODE_PRIVATE);

    ScrollView sv = new ScrollView(this);
    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(40, 90, 40, 40);
    sv.addView(root);

    TextView title = new TextView(this);
    title.setText("أمان — متابعة السيلز");
    title.setTextSize(22);
    title.setGravity(Gravity.CENTER);
    root.addView(title);

    loginBox = new LinearLayout(this);
    loginBox.setOrientation(LinearLayout.VERTICAL);
    final EditText u = new EditText(this);
    u.setHint("اسم المستخدم");
    final EditText p = new EditText(this);
    p.setHint("كلمة المرور");
    p.setInputType(129);
    Button lb = new Button(this);
    lb.setText("دخول");
    loginBox.addView(u);
    loginBox.addView(p);
    loginBox.addView(lb);
    root.addView(loginBox);

    mainBox = new LinearLayout(this);
    mainBox.setOrientation(LinearLayout.VERTICAL);
    status = new TextView(this);
    status.setTextSize(17);
    status.setPadding(0, 30, 0, 30);
    Button bin = new Button(this);
    bin.setText("تسجيل حضور");
    Button bout = new Button(this);
    bout.setText("تسجيل انصراف");
    Button rf = new Button(this);
    rf.setText("تحديث الحالة");
    Button lo = new Button(this);
    lo.setText("خروج من الحساب");
    mainBox.addView(status);
    mainBox.addView(bin);
    mainBox.addView(bout);
    mainBox.addView(rf);
    mainBox.addView(lo);
    root.addView(mainBox);
    setContentView(sv);

    lb.setOnClickListener(v -> doLogin(u.getText().toString().trim(), p.getText().toString()));
    bin.setOnClickListener(v -> punch("in"));
    bout.setOnClickListener(v -> punch("out"));
    rf.setOnClickListener(v -> refreshStatus());
    lo.setOnClickListener(v -> {
      sp.edit().remove("token").apply();
      stopService(new Intent(this, TrackService.class));
      status.setText("");
      showLogged(false);
    });

    boolean logged = sp.getString("token", "").length() > 0;
    showLogged(logged);
    if (logged) {
      ensurePerms();
      startTrack();
      refreshStatus();
    }
  }

  private void showLogged(boolean logged) {
    loginBox.setVisibility(logged ? LinearLayout.GONE : LinearLayout.VISIBLE);
    mainBox.setVisibility(logged ? LinearLayout.VISIBLE : LinearLayout.GONE);
  }

  private void ensurePerms() {
    if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
          Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
    } else if (checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(new String[]{Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 2);
    }
    if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3);
    }
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
    super.onRequestPermissionsResult(code, perms, res);
    if (code == 1 && res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) {
      ensurePerms();
    }
  }

  private void startTrack() {
    try { startForegroundService(new Intent(this, TrackService.class)); }
    catch (Exception e) { }
  }

  private void ui(final String s) {
    runOnUiThread(new Runnable() {
      public void run() { status.setText(s); }
    });
  }

  private void doLogin(final String user, final String pass) {
    if (user.length() == 0 || pass.length() == 0) { status.setText("اكتب اسم المستخدم وكلمة المرور"); return; }
    status.setText("بيتم تسجيل الدخول…");
    new Thread(new Runnable() {
      public void run() {
        try {
          org.json.JSONObject o = new org.json.JSONObject();
          o.put("p_username", user);
          o.put("p_password", pass);
          final String r = Net.post("aman_crm_login", o.toString());
          if (r.startsWith("ERR:")) { ui("خطأ: " + r.substring(4)); return; }
          final org.json.JSONObject jr = new org.json.JSONObject(r);
          final String err = jr.optString("error", "");
          if (err.length() > 0) { ui(err); return; }
          final String tk = jr.optString("token", "");
          if (tk.length() < 10) { ui("مفيش توكن — كلّم الإدارة"); return; }
          sp.edit().putString("token", tk).apply();
          runOnUiThread(new Runnable() {
            public void run() { showLogged(true); ensurePerms(); startTrack(); refreshStatus(); }
          });
        } catch (final Exception e) { ui("مشكلة في الاتصال: " + e.getMessage()); }
      }
    }).start();
  }

  private void currentLocation(final LocCb cb) {
    final LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
    Location last = null;
    try {
      for (String p : lm.getProviders(true)) {
        Location l = lm.getLastKnownLocation(p);
        if (l != null && (last == null || l.getTime() > last.getTime())) last = l;
      }
    } catch (Exception e) { }
    if (last != null && System.currentTimeMillis() - last.getTime() < 120000) { cb.got(last); return; }

    final Location fallback = last;
    final boolean[] done = {false};
    final LocationListener[] lis = new LocationListener[1];
    lis[0] = new LocationListener() {
      public void onLocationChanged(Location l) {
        if (done[0]) return;
        done[0] = true;
        try { lm.removeUpdates(lis[0]); } catch (Exception e) { }
        cb.got(l);
      }
      public void onStatusChanged(String a, int b, Bundle c) { }
      public void onProviderEnabled(String a) { }
      public void onProviderDisabled(String a) { }
    };
    try {
      if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER))
        lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0, 0, lis[0], Looper.getMainLooper());
      if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER))
        lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0, 0, lis[0], Looper.getMainLooper());
    } catch (Exception e) { }
    new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
      public void run() {
        if (done[0]) return;
        done[0] = true;
        try { lm.removeUpdates(lis[0]); } catch (Exception e) { }
        cb.got(fallback);
      }
    }, 15000);
  }

  private void punch(final String kind) {
    status.setText("بيتم تحديد موقعك…");
    currentLocation(new LocCb() {
      public void got(final Location l) {
        if (l == null) { status.setText("مفيش إحداثيات — اتأكد إن الموقع مفتوح ومسموح للتطبيق"); return; }
        new Thread(new Runnable() {
          public void run() {
            try {
              org.json.JSONObject o = new org.json.JSONObject();
              o.put("p_token", sp.getString("token", ""));
              o.put("p_kind", kind);
              o.put("p_lat", l.getLatitude());
              o.put("p_lon", l.getLongitude());
              o.put("p_acc", l.getAccuracy());
              final String r = Net.post("aman_crm_att_punch", o.toString());
              runOnUiThread(new Runnable() {
                public void run() {
                  if (r.startsWith("ERR:")) status.setText(r.substring(4));
                  else { status.setText(r); refreshStatus(); }
                }
              });
            } catch (final Exception e) { ui("مشكلة في الاتصال: " + e.getMessage()); }
          }
        }).start();
      }
    });
  }

  private void refreshStatus() {
    final String tk = sp.getString("token", "");
    if (tk.length() < 10) return;
    new Thread(new Runnable() {
      public void run() {
        try {
          org.json.JSONObject o = new org.json.JSONObject();
          o.put("p_token", tk);
          final String r = Net.post("aman_crm_att_me", o.toString());
          if (r.startsWith("ERR:")) { ui(r.substring(4)); return; }
          org.json.JSONObject j = new org.json.JSONObject(r);
          String s = "المكتب: " + j.optString("office") + "\nالنطاق: " + j.optInt("radius") + " متر";
          org.json.JSONObject t = j.optJSONObject("today");
          if (t == null) s += "\nمسجّلتش حضور النهارده";
          else s += "\nحضور: " + t.optString("in", "—") + "\nانصراف: " + t.optString("out", "—");
          ui(s);
        } catch (final Exception e) { ui("مشكلة في الاتصال: " + e.getMessage()); }
      }
    }).start();
  }
}
