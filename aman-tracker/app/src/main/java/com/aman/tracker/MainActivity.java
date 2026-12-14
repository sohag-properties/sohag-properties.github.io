package com.aman.tracker;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;

public class MainActivity extends Activity {

  private static final int NAVY = Color.parseColor("#0B1550");
  private static final int GOLD = Color.parseColor("#D7A014");
  private static final int MUTED = Color.parseColor("#6B7080");

  private SharedPreferences sp;
  private TextView status, clockLine, distLine, badge, sessionNote;
  private LinearLayout loginCard, mainCard;

  private interface LocCb { void got(Location l); }

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    sp = securePrefs(this);

    ScrollView sv = new ScrollView(this);
    sv.setBackgroundResource(R.drawable.bg_navy);
    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(dp(18), dp(28), dp(18), dp(28));
    sv.addView(root);

    // ===== الهوية =====
    LinearLayout brandCard = new LinearLayout(this);
    brandCard.setOrientation(LinearLayout.VERTICAL);
    brandCard.setGravity(Gravity.CENTER);
    brandCard.setBackgroundResource(R.drawable.card_navy);
    brandCard.setPadding(dp(16), dp(14), dp(16), dp(14));
    ImageView logo = new ImageView(this);
    logo.setImageResource(R.drawable.aman_logo);
    brandCard.addView(logo, new LinearLayout.LayoutParams(dp(190), dp(92)));
    TextView appName = new TextView(this);
    appName.setText("سيلز أمان");
    appName.setTextSize(20);
    appName.setTypeface(Typeface.DEFAULT_BOLD);
    appName.setTextColor(GOLD);
    appName.setGravity(Gravity.CENTER);
    appName.setPadding(0, dp(10), 0, 0);
    brandCard.addView(appName);
    root.addView(brandCard, lp(-1, -2));

    // ===== الدخول =====
    loginCard = new LinearLayout(this);
    loginCard.setOrientation(LinearLayout.VERTICAL);
    loginCard.setBackgroundResource(R.drawable.card_white);
    loginCard.setPadding(dp(16), dp(18), dp(16), dp(18));
    LinearLayout.LayoutParams lcp = new LinearLayout.LayoutParams(-1, -2);
    lcp.topMargin = dp(14);

    final EditText user = new EditText(this);
    user.setHint("اسم المستخدم");
    user.setBackgroundResource(R.drawable.input_bg);
    user.setPadding(dp(14), dp(12), dp(14), dp(12));
    final EditText pass = new EditText(this);
    pass.setHint("كلمة المرور");
    pass.setInputType(129);
    pass.setBackgroundResource(R.drawable.input_bg);
    pass.setPadding(dp(14), dp(12), dp(14), dp(12));
    LinearLayout.LayoutParams ip = new LinearLayout.LayoutParams(-1, -2);
    ip.bottomMargin = dp(10);

    Button login = new Button(this);
    login.setText("دخول");
    login.setTextColor(Color.parseColor("#241A00"));
    login.setTypeface(Typeface.DEFAULT_BOLD);
    login.setBackgroundResource(R.drawable.btn_gold);
    LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams(-1, dp(50));
    bp.topMargin = dp(6);

    status = new TextView(this);
    status.setTextSize(14);
    status.setTextColor(MUTED);
    status.setPadding(0, dp(12), 0, 0);
    status.setGravity(Gravity.CENTER);

    loginCard.addView(user, ip);
    loginCard.addView(pass, ip);
    loginCard.addView(login, bp);
    loginCard.addView(status, new LinearLayout.LayoutParams(-1, -2));
    root.addView(loginCard, lcp);

    // ===== شاشة الحضور =====
    mainCard = new LinearLayout(this);
    mainCard.setOrientation(LinearLayout.VERTICAL);
    mainCard.setBackgroundResource(R.drawable.card_white);
    mainCard.setPadding(dp(16), dp(16), dp(16), dp(16));
    LinearLayout.LayoutParams mcp = new LinearLayout.LayoutParams(-1, -2);
    mcp.topMargin = dp(14);

    TextView todayTitle = new TextView(this);
    todayTitle.setText("حضور اليوم");
    todayTitle.setTextSize(17);
    todayTitle.setTypeface(Typeface.DEFAULT_BOLD);
    todayTitle.setTextColor(NAVY);
    mainCard.addView(todayTitle);

    clockLine = new TextView(this);
    clockLine.setTextSize(15);
    clockLine.setTextColor(Color.parseColor("#2B3050"));
    clockLine.setPadding(0, dp(8), 0, 0);
    mainCard.addView(clockLine);

    badge = new TextView(this);
    badge.setTextSize(13);
    badge.setPadding(dp(12), dp(6), dp(12), dp(6));
    LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(-2, -2);
    blp.topMargin = dp(10);
    mainCard.addView(badge, blp);

    distLine = new TextView(this);
    distLine.setTextSize(14);
    distLine.setTextColor(MUTED);
    distLine.setPadding(0, dp(8), 0, 0);
    mainCard.addView(distLine);

    Button in = new Button(this);
    in.setText("تسجيل حضور");
    in.setTextColor(Color.parseColor("#241A00"));
    in.setTypeface(Typeface.DEFAULT_BOLD);
    in.setBackgroundResource(R.drawable.btn_gold);
    LinearLayout.LayoutParams ip2 = new LinearLayout.LayoutParams(-1, dp(52));
    ip2.topMargin = dp(14);

    Button out = new Button(this);
    out.setText("تسجيل انصراف");
    out.setTextColor(NAVY);
    out.setTypeface(Typeface.DEFAULT_BOLD);
    out.setBackgroundResource(R.drawable.btn_outline);
    LinearLayout.LayoutParams op2 = new LinearLayout.LayoutParams(-1, dp(52));
    op2.topMargin = dp(10);

    Button refresh = new Button(this);
    refresh.setText("تحديث الحالة");
    refresh.setTextColor(NAVY);
    refresh.setBackgroundColor(Color.TRANSPARENT);
    Button logout = new Button(this);
    logout.setText("خروج من الحساب");
    logout.setTextColor(Color.parseColor("#C0392B"));
    logout.setBackgroundColor(Color.TRANSPARENT);
    LinearLayout row = new LinearLayout(this);
    row.setOrientation(LinearLayout.HORIZONTAL);
    row.addView(refresh, new LinearLayout.LayoutParams(0, -2, 1));
    row.addView(logout, new LinearLayout.LayoutParams(0, -2, 1));

    sessionNote = new TextView(this);
    sessionNote.setTextSize(12);
    sessionNote.setTextColor(MUTED);
    sessionNote.setPadding(0, dp(6), 0, 0);
    sessionNote.setText("الدخول محفوظ على الجهاز — مش هتحتاج تكتب كلمة السر كل مرة");

    mainCard.addView(in, ip2);
    mainCard.addView(out, op2);
    mainCard.addView(row, new LinearLayout.LayoutParams(-1, -2));
    mainCard.addView(sessionNote, new LinearLayout.LayoutParams(-1, -2));
    root.addView(mainCard, mcp);

    setContentView(sv);

    login.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { doLogin(user.getText().toString().trim(), pass.getText().toString()); }
    });
    in.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { punch("in"); }
    });
    out.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { punch("out"); }
    });
    refresh.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { refreshStatus(); }
    });
    logout.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) {
        sp.edit().remove("token").apply();
        try { stopService(new Intent(MainActivity.this, TrackService.class)); } catch (Exception e) { }
        showLogged(false);
      }
    });

    boolean logged = sp.getString("token", "").length() > 10;
    showLogged(logged);
    if (logged) {
      ensurePerms();
      startTrack();
      refreshStatus();
    }
    handleDeepLink(getIntent());
  }

  static SharedPreferences securePrefs(Context ctx) {
    try {
      MasterKey key = new MasterKey.Builder(ctx).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build();
      return EncryptedSharedPreferences.create(ctx, "aman_secure", key,
          EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
          EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM);
    } catch (Exception e) {
      return ctx.getSharedPreferences("aman", MODE_PRIVATE);
    }
  }

  private int dp(int v) { return Math.round(getResources().getDisplayMetrics().density * v); }
  private LinearLayout.LayoutParams lp(int w, int h) { return new LinearLayout.LayoutParams(w, h); }

  private void showLogged(boolean logged) {
    loginCard.setVisibility(logged ? View.GONE : View.VISIBLE);
    mainCard.setVisibility(logged ? View.VISIBLE : View.GONE);
    if (!logged) { status.setText(""); }
  }

  private void ensurePerms() {
    if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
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
    if (code == 1 && res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) ensurePerms();
  }

  private void startTrack() {
    try { startForegroundService(new Intent(this, TrackService.class)); } catch (Exception e) { }
  }

  private void ui(final String s) {
    runOnUiThread(new Runnable() { public void run() { if (status != null) status.setText(s); } });
  }

  private void doLogin(final String user, final String pass) {
    if (user.length() == 0 || pass.length() == 0) { ui("اكتب اسم المستخدم وكلمة المرور"); return; }
    ui("بيتم تسجيل الدخول…");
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
            public void run() { showLogged(true); ensurePerms(); startTrack(); refreshStatus(); runPendingPunch(); }
          });
        } catch (final Exception e) { ui("مشكلة في الاتصال: " + e.getMessage()); }
      }
    }).start();
  }

  @Override
  protected void onResume() {
    super.onResume();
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

  private String pendingKind = null;
  private String pendingOp = null;

  /** الرابط من أمان: aman://punch?kind=in|out — مفيش أي توكن أو كلمة مرور جواه */
  private void handleDeepLink(android.content.Intent it) {
    try {
      if (it == null || it.getData() == null) return;
      android.net.Uri u = it.getData();
      if (!"aman".equals(u.getScheme()) || !"punch".equals(u.getHost())) return;
      String k = u.getQueryParameter("kind");
      if (!"in".equals(k) && !"out".equals(k)) return;
      String op = u.getQueryParameter("op");
      if (op != null) op = op.replaceAll("[^A-Za-z0-9]", "");
      pendingKind = k;
      pendingOp = (op != null && op.length() >= 8) ? op : null;
      runPendingPunch();
    } catch (Exception e) { }
  }

  private void runPendingPunch() {
    if (pendingKind == null) return;
    if (sp.getString("token", "").length() < 10) {
      status.setText("سجّل الدخول الأول، وبعدها نكمّل " + ("in".equals(pendingKind) ? "الحضور" : "الانصراف"));
      return;
    }
    askConfirm();
  }

  /** مفيش تسجيل تلقائي بمجرد فتح الرابط: لازم الموظف يأكد بنفسه */
  private void askConfirm() {
    final String k = pendingKind, op = pendingOp;
    if (k == null) return;
    pendingKind = null; pendingOp = null;
    final String label = "in".equals(k) ? "تسجيل الحضور" : "تسجيل الانصراف";
    try {
      new android.app.AlertDialog.Builder(this)
        .setMessage("تأكيد " + label + " دلوقتي؟")
        .setPositiveButton("أكّد " + label, new android.content.DialogInterface.OnClickListener() {
          public void onClick(android.content.DialogInterface d, int w) { punch(k, op); }
        })
        .setNegativeButton("إلغاء", null)
        .show();
    } catch (Exception e) { status.setText("تعذّر عرض التأكيد — افتح التطبيق وجرّب تاني"); }
  }

  @Override
  protected void onNewIntent(android.content.Intent it) {
    super.onNewIntent(it);
    setIntent(it);
    handleDeepLink(it);
  }

  private void punch(final String kind) { punch(kind, null); }

  private void punch(final String kind, final String op) {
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
              if (op != null && op.length() >= 8) o.put("p_op", op);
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
    currentLocation(new LocCb() {
      public void got(Location l) {
        final double lat = l == null ? 0 : l.getLatitude();
        final double lon = l == null ? 0 : l.getLongitude();
        new Thread(new Runnable() {
          public void run() {
            try {
              org.json.JSONObject o = new org.json.JSONObject();
              o.put("p_token", tk);
              if (lat != 0 || lon != 0) { o.put("p_lat", lat); o.put("p_lon", lon); }
              final String r = Net.post("aman_crm_att_me", o.toString());
              if (r.startsWith("ERR:")) { ui(r.substring(4)); return; }
              final org.json.JSONObject j = new org.json.JSONObject(r);
              runOnUiThread(new Runnable() {
                public void run() {
                  org.json.JSONObject t = j.optJSONObject("today");
                  if (t == null) clockLine.setText("مسجّلتش حضور النهارده");
                  else clockLine.setText("حضور: " + t.optString("in", "—") + "   ·   انصراف: " + t.optString("out", "—")
                      + (t.has("hours") && !t.isNull("hours") ? "   ·   ساعات: " + t.opt("hours") : ""));
                  int radius = j.optInt("radius", 150);
                  if (j.has("dist") && !j.isNull("dist")) {
                    int d = j.optInt("dist");
                    boolean inside = j.optBoolean("inside", false);
                    badge.setText(inside ? "جوّه النطاق" : "برّه النطاق");
                    badge.setBackgroundResource(inside ? R.drawable.pill_green : R.drawable.pill_red);
                    badge.setTextColor(inside ? Color.parseColor("#1E8E4A") : Color.parseColor("#C0392B"));
                    distLine.setText("المسافة من المكتب: " + d + " متر · النطاق المسموح " + radius + " متر");
                  } else {
                    badge.setText("الموقع مش متاح");
                    badge.setBackgroundResource(R.drawable.pill_red);
                    badge.setTextColor(Color.parseColor("#C0392B"));
                    distLine.setText("النطاق المسموح: " + radius + " متر");
                  }
                  status.setText(j.optString("office", ""));
                }
              });
            } catch (final Exception e) { ui("مشكلة في الاتصال: " + e.getMessage()); }
          }
        }).start();
      }
    });
  }
}
