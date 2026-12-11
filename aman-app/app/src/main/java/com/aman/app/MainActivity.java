package com.aman.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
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

import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends Activity {

  private WebView web;
  private SwipeRefreshLayout refresh;
  private View splash;
  private View errorView;
  private boolean hadError = false;

  @SuppressLint("SetJavaScriptEnabled")
  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);

    FrameLayout root = new FrameLayout(this);

    refresh = new SwipeRefreshLayout(this);
    refresh.setColorSchemeColors(Color.parseColor("#D7A014"));

    web = new WebView(this);
    WebSettings s = web.getSettings();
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

    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String host = u.getHost() == null ? "" : u.getHost();
        if (host.endsWith("sohag-properties.github.io") || host.endsWith("supabase.co")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }

      @Override
      public void onPageFinished(WebView v, String url) {
        refresh.setRefreshing(false);
        if (!hadError) hideSplash();
        syncTokenAndService();
        web.postDelayed(new Runnable() { public void run() { syncTokenAndService(); } }, 4000);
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

    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public void onProgressChanged(WebView v, int p) {
        if (p > 85) refresh.setRefreshing(false);
      }
    });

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
    else web.loadUrl(BuildConfig.START_URL);
    handleIntent(getIntent());
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    handleIntent(intent);
  }

  private void handleIntent(Intent i) {
    if (i != null && "notifs".equals(i.getStringExtra("go")) && web != null) {
      web.postDelayed(new Runnable() {
        public void run() { try { web.evaluateJavascript("try{go('notifs')}catch(e){}", null); } catch (Exception e) { } }
      }, 2500);
    }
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
        web.loadUrl(BuildConfig.START_URL);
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
  public void onBackPressed() {
    if (errorView.getVisibility() == View.VISIBLE) { super.onBackPressed(); return; }
    if (web != null && web.canGoBack()) web.goBack();
    else super.onBackPressed();
  }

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
