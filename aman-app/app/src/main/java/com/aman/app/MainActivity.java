package com.aman.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import android.webkit.JavascriptInterface;

public class MainActivity extends Activity {

  private WebView web;
  private SwipeRefreshLayout refresh;
  private View splash;
  private View errorView;
  private boolean hadError = false;
  private SharedPreferences sec;

  /** تخزين آمن للتوكن (مشفّر بمفتاح في Android Keystore) */
  private SharedPreferences secure() {
    if (sec != null) return sec;
    try {
      MasterKey key = new MasterKey.Builder(this).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build();
      sec = EncryptedSharedPreferences.create(this, "aman_secure", key,
          EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
          EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM);
    } catch (Exception e) {
      sec = getSharedPreferences("aman", MODE_PRIVATE);
    }
    return sec;
  }

  /** سجل بسيط نقراه إحنا — آخر شاشة وآخر خطأ، مش صندوق أسود */
  void logLine(String tag, String msg) {
    try {
      String line = new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss", java.util.Locale.US).format(new java.util.Date())
          + " | " + tag + " | " + (msg == null ? "" : msg.replace("\n", " "));
      java.io.File f = new java.io.File(getFilesDir(), "aman-log.txt");
      if (f.exists() && f.length() > 120000) f.delete();
      java.io.FileWriter fw = new java.io.FileWriter(f, true);
      fw.write(line + "\n"); fw.close();
    } catch (Throwable t) { }
  }


    /** أي رابط مش تابع للموقع يفتح برّه (واتساب/تليفون/بريد/متصفح) */
    static boolean externalUrl(String url) {
      try {
        if (url == null) return false;
        android.net.Uri u = android.net.Uri.parse(url);
        String scheme = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
        if (scheme.equals("tel") || scheme.equals("mailto") || scheme.equals("sms")
            || scheme.equals("whatsapp") || scheme.equals("intent") || scheme.equals("market")) return true;
        if (!scheme.equals("http") && !scheme.equals("https")) return false;
        String h = u.getHost() == null ? "" : u.getHost();
        if (h.endsWith("sohag-properties.github.io") || h.endsWith("supabase.co")) return false;
        return true;
      } catch (Exception e) { return false; }
    }

    /** جسر المشاركة: الصفحة الموثوقة بس، نوع PNG وحجم محدود، والمقصد ملف محلي جوه التطبيق */
    static final String TRUSTED_HOST = "sohag-properties.github.io";
    static final int MAX_SHARE_BYTES = 6 * 1024 * 1024;

    static boolean isTrustedPage(String url) {
      try {
        if (url == null) return false;
        android.net.Uri u = android.net.Uri.parse(url);
        if (!"https".equals(u.getScheme())) return false;
        String h = u.getHost() == null ? "" : u.getHost();
        String path = u.getPath() == null ? "" : u.getPath();
        return (h.equals(TRUSTED_HOST) || h.endsWith("." + TRUSTED_HOST)) && path.startsWith("/aman");
      } catch (Exception e) { return false; }
    }

    static String validateShare(String b64, byte[] png) {
      if (b64 == null || b64.length() < 32) return "مفيش صورة للمشاركة";
      if (png == null || png.length < 8) return "الصورة مش مقروءة";
      if (png.length > MAX_SHARE_BYTES) return "الصورة أكبر من الحد المسموح";
      boolean pngSig = (png[0] & 0xFF) == 0x89 && png[1] == 0x50 && png[2] == 0x4E && png[3] == 0x47;
      if (!pngSig) return "نوع الصورة غير مدعوم";
      return null;
    }

    android.content.Intent buildShareIntent(byte[] png, String text) throws Exception {
      java.io.File dir = new java.io.File(getCacheDir(), "shared");
      if (!dir.exists()) dir.mkdirs();
      java.io.File f = new java.io.File(dir, "aman-ad.png");
      java.io.FileOutputStream fo = new java.io.FileOutputStream(f);
      try { fo.write(png); } finally { fo.close(); }
      android.net.Uri u = androidx.core.content.FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", f);
      android.content.Intent send = new android.content.Intent(android.content.Intent.ACTION_SEND);
      send.setType("image/png");
      send.putExtra(android.content.Intent.EXTRA_STREAM, u);
      send.putExtra(android.content.Intent.EXTRA_TEXT, text == null ? "" : text);
      send.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
      return android.content.Intent.createChooser(send, "مشاركة الإعلان");
    }

    @JavascriptInterface public void shareImage(final String b64, final String text) {
      try {
        final String page = web == null ? null : web.getUrl();
        if (!isTrustedPage(page)) { logLine("SHARE", "رفض: صفحة غير موثوقة"); return; }
        final byte[] png = android.util.Base64.decode(b64 == null ? "" : b64, android.util.Base64.DEFAULT);
        String err = validateShare(b64, png);
        if (err != null) { logLine("SHARE", "رفض: " + err); return; }
        runOnUiThread(new Runnable() {
          public void run() {
            try { startActivity(buildShareIntent(png, text)); }
            catch (Exception e) { logLine("SHARE", "فشل: " + e.getMessage()); }
          }
        });
      } catch (Exception e) { logLine("SHARE", "فشل: " + e.getMessage()); }
    }


  public class Bridge {
    @JavascriptInterface public String getToken() { return secure().getString("token", ""); }
    @JavascriptInterface public void saveToken(String t) {
      if (t == null || t.length() < 6) return;
      secure().edit().putString("token", t).apply();
      getSharedPreferences("aman", MODE_PRIVATE).edit().putString("token", t).apply();
      try { startForegroundService(new Intent(MainActivity.this, NotifyService.class)); } catch (Exception e) { }
    }
    @JavascriptInterface public void logJs(String msg) { logLine("JS", msg); }
    @JavascriptInterface public void screen(String v) { logLine("SCREEN", v); }

    @JavascriptInterface public void logout() {
      secure().edit().remove("token").apply();
      getSharedPreferences("aman", MODE_PRIVATE).edit().remove("token").apply();
    }
  }

  /** زر الرجوع: يرجع جوه الشاشات الأول، ولو على الرئيسية بيسأل قبل الخروج */
  @Override
  public void onBackPressed() {
    if (web == null) { moveTaskToBack(true); return; }
    web.evaluateJavascript("(function(){try{return window.__amanBack?window.__amanBack():false}catch(e){return false}})()",
        new android.webkit.ValueCallback<String>() {
          @Override public void onReceiveValue(String v) {
            if ("true".equals(String.valueOf(v).trim())) return;
            askExit();
          }
        });
  }

  private void askExit() {
    try {
      new android.app.AlertDialog.Builder(this)
          .setMessage("تحب تقفل أمان؟")
          .setPositiveButton("قفل التطبيق", new android.content.DialogInterface.OnClickListener() {
            public void onClick(android.content.DialogInterface d, int w) { moveTaskToBack(true); }
          })
          .setNegativeButton("رجوع", null)
          .show();
    } catch (Exception e) { moveTaskToBack(true); }
  }

  @SuppressLint("SetJavaScriptEnabled")
  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);

    FrameLayout root = new FrameLayout(this);

    refresh = new SwipeRefreshLayout(this);
    refresh.setColorSchemeColors(Color.parseColor("#D7A014"));

    web = new WebView(this);
    configureWeb(web);
    refresh.addView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    refresh.setOnRefreshListener(new SwipeRefreshLayout.OnRefreshListener() {
      @Override public void onRefresh() {
        hadError = false;
        hideError();
        web.reload();
      }
    });
    root.addView(refresh, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

    splash = buildSplash();
    root.addView(splash, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

    errorView = buildError();
    errorView.setVisibility(View.GONE);
    root.addView(errorView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

    setContentView(root);

    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
      try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 91); } catch (Exception e) { }
    }

    if (b != null) web.restoreState(b);
    else web.loadUrl(startUrl());
    handleIntent(getIntent());
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    handleIntent(intent);
  }

  private void handleIntent(Intent i) {
    if (i == null || web == null) return;
    String g = i.getStringExtra("go");
    if (g == null || g.length() == 0) return;
    // الراوت جاي من إشعار بتاعنا: نسمح بحروف وأرقام و/ و- بس
    if (!g.matches("[a-zA-Z0-9/_-]{1,60}")) g = "notifs";
    final String route = g;
    web.postDelayed(new Runnable() {
      public void run() {
        try {
          web.evaluateJavascript("try{(window.routeOpen?routeOpen('" + route + "'):go('notifs'))}catch(e){}", null);
        } catch (Exception e) { }
      }
    }, 2500);
  }

  /** رابط التحميل مع كاش-باستر: GitHub Pages بيرجّع max-age=600، فكل تعديل صفحة يوصل فوراً */
  private String startUrl() {
    String u = BuildConfig.START_URL;
    return u + (u.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis();
  }

  /** بعد موت الـ renderer: نشيل الـ WebView الميت ونبني واحد جديد ونرجّع المستخدم */
  private void recover() {
    try {
      hadError = false;
      refresh.removeAllViews();
      web = new WebView(this);
      configureWeb(web);
      refresh.addView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
      showSplash();
      web.loadUrl(startUrl());
      logLine("RECOVER", "rebuilt webview");
    } catch (Throwable t) { logLine("RECOVER-ERR", String.valueOf(t)); }
  }

  /** يسحب توكن الدخول من الصفحة ويشغّل خدمة الإشعارات */
  private void syncTokenAndService() {
    try {
      web.evaluateJavascript("(function(){try{return sessionStorage.getItem('aman_tok')||''}catch(e){return ''}})()", new android.webkit.ValueCallback<String>() {
        @Override public void onReceiveValue(String v) {
          String t = v == null ? "" : v.replace("\"", "").trim();
          if (t.length() < 6 || "null".equals(t)) return;
          getSharedPreferences("aman", MODE_PRIVATE).edit().putString("token", t).apply();
          try { startForegroundService(new Intent(MainActivity.this, NotifyService.class)); } catch (Exception e) { }
        }
      });
    } catch (Exception e) { }
  }

  /** إعدادات وكلاء الـ WebView — بنستخدمها في البداية وكمان بعد موت الـ renderer */
  private void configureWeb(final WebView w) {
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setLoadWithOverviewMode(true);
    s.setUseWideViewPort(true);
    s.setSupportZoom(false);
    s.setBuiltInZoomControls(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    s.setCacheMode(WebSettings.LOAD_DEFAULT);
    CookieManager.getInstance().setAcceptCookie(true);
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

    w.addJavascriptInterface(new Bridge(), "AndroidAman");

    w.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!externalUrl(u.toString())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }

      @Override
      public void onPageFinished(WebView v, String url) {
        logLine("PAGE", url);
        refresh.setRefreshing(false);
        if (!hadError) hideSplash();
        syncTokenAndService();
        w.postDelayed(new Runnable() { public void run() { syncTokenAndService(); } }, 4000);
      }

      @Override
      public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
        logLine("CRASH", "renderer gone, didCrash=" + (d != null && d.didCrash()));
        try { v.destroy(); } catch (Throwable t) { }
        try {
          android.widget.Toast.makeText(MainActivity.this, "حصلت مشكلة في الصفحة — جاري إعادة التحميل", android.widget.Toast.LENGTH_LONG).show();
        } catch (Throwable t) { }
        recover();
        return true;
      }

      @Override
      public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) {
          hadError = true;
          hideSplash();
          showError();
        }
      }
    });

    w.setWebChromeClient(new WebChromeClient() {
      @Override
      public void onProgressChanged(WebView v, int p) {
        if (p > 85) refresh.setRefreshing(false);
      }
    });

  }

  private View buildSplash() {
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setGravity(Gravity.CENTER);
    box.setBackgroundResource(R.drawable.splash_bg);

    LinearLayout card = new LinearLayout(this);
    card.setBackgroundResource(R.drawable.card_navy);
    card.setGravity(Gravity.CENTER);
    card.setPadding(dp(16), dp(12), dp(16), dp(12));
    ImageView logo = new ImageView(this);
    logo.setImageResource(R.drawable.aman_logo);
    logo.setLayoutParams(new LinearLayout.LayoutParams(dp(220), dp(107)));
    card.addView(logo);
    box.addView(card);

    TextView name = new TextView(this);
    name.setText("أمان");
    name.setTextColor(Color.parseColor("#F0C75E"));
    name.setTextSize(26);
    name.setTypeface(Typeface.DEFAULT_BOLD);
    name.setGravity(Gravity.CENTER);
    name.setPadding(0, dp(18), 0, dp(6));
    box.addView(name);

    TextView sub = new TextView(this);
    sub.setText("للتطوير العقاري");
    sub.setTextColor(Color.parseColor("#B9C0DE"));
    sub.setTextSize(13);
    sub.setGravity(Gravity.CENTER);
    box.addView(sub);

    ProgressBar pb = new ProgressBar(this);
    LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(dp(34), dp(34));
    plp.topMargin = dp(28);
    pb.setLayoutParams(plp);
    box.addView(pb);
    return box;
  }

  private View buildError() {
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setGravity(Gravity.CENTER);
    box.setBackgroundColor(Color.parseColor("#0B1550"));
    box.setPadding(dp(28), dp(28), dp(28), dp(28));

    TextView t = new TextView(this);
    t.setText("مفيش اتصال بالإنترنت");
    t.setTextColor(Color.WHITE);
    t.setTextSize(19);
    t.setTypeface(Typeface.DEFAULT_BOLD);
    t.setGravity(Gravity.CENTER);
    box.addView(t);

    TextView m = new TextView(this);
    m.setText("اتأكد من الشبكة وجرب تاني");
    m.setTextColor(Color.parseColor("#B9C0DE"));
    m.setTextSize(14);
    m.setGravity(Gravity.CENTER);
    m.setPadding(0, dp(10), 0, dp(22));
    box.addView(m);

    Button retry = new Button(this);
    retry.setText("حاول تاني");
    retry.setTextColor(Color.parseColor("#241A00"));
    retry.setTypeface(Typeface.DEFAULT_BOLD);
    retry.setBackgroundResource(R.drawable.btn_gold);
    retry.setPadding(dp(26), dp(10), dp(26), dp(10));
    retry.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) {
        hadError = false;
        hideError();
        showSplash();
        web.loadUrl(startUrl());
      }
    });
    box.addView(retry);
    return box;
  }

  private int dp(int v) {
    return Math.round(getResources().getDisplayMetrics().density * v);
  }

  private void hideSplash() {
    if (splash != null && splash.getVisibility() == View.VISIBLE) {
      splash.animate().alpha(0f).setDuration(260).withEndAction(new Runnable() {
        @Override public void run() { splash.setVisibility(View.GONE); }
      }).start();
    }
  }

  private void showSplash() {
    splash.setAlpha(1f);
    splash.setVisibility(View.VISIBLE);
  }

  private void showError() { errorView.setVisibility(View.VISIBLE); }
  private void hideError() { errorView.setVisibility(View.GONE); }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    if (web != null) web.saveState(out);
  }

  @Override
  protected void onDestroy() {
    if (web != null) web.destroy();
    super.onDestroy();
  }
}
