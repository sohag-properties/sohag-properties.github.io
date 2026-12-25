package com.aman.tracker;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;

public class TrackService extends Service {
  private String token = "";
  private volatile boolean alive = true;
  private int lastUnread = -1;

  private final LocationListener listener = new LocationListener() {
    public void onLocationChanged(final Location l) {
      if (l == null) return;
      new Thread(new Runnable() {
        public void run() {
          try {
            org.json.JSONObject o = new org.json.JSONObject();
            o.put("p_token", token);
            o.put("p_lat", l.getLatitude());
            o.put("p_lon", l.getLongitude());
            o.put("p_acc", l.getAccuracy());
            Net.post("aman_crm_att_ping", o.toString());
          } catch (Exception e) { }
        }
      }).start();
    }
    public void onStatusChanged(String a, int b, Bundle c) { }
    public void onProviderEnabled(String a) { }
    public void onProviderDisabled(String a) { }
  };

  public void onCreate() {
    super.onCreate();
    SharedPreferences sp = getSharedPreferences("aman", MODE_PRIVATE);
    token = sp.getString("token", "");
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    nm.createNotificationChannel(new NotificationChannel("aman", "متابعة الموقع", NotificationManager.IMPORTANCE_LOW));
    Notification n = new Notification.Builder(this, "aman")
        .setContentTitle("أمان — متابعة السيلز")
        .setContentText("التطبيق بيسجّل موقعك أثناء وقت العمل")
        .setSmallIcon(android.R.drawable.ic_menu_mylocation)
        .build();
    startForeground(1, n);
    LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
    try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 300000, 0, listener, Looper.getMainLooper()); } catch (Exception e) { }
    try { lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 300000, 0, listener, Looper.getMainLooper()); } catch (Exception e) { }

    nm.createNotificationChannel(new NotificationChannel("aman_alerts", "إشعارات أمان", NotificationManager.IMPORTANCE_HIGH));
    new Thread(new Runnable() { public void run() { notifLoop(); } }).start();
  }

  /** يسأل السيرفر بتاعنا كل ٤٥ ثانية: فيه إشعارات جديدة؟ — من غير أي خدمة خارجية */
  private void notifLoop() {
    SharedPreferences sp = getSharedPreferences("aman", MODE_PRIVATE);
    while (alive) {
      try {
        String t = sp.getString("token", token);
        if (t != null && t.length() > 5) {
          org.json.JSONObject o = new org.json.JSONObject();
          o.put("p_token", t);
          String r = Net.post("aman_crm_notifs", o.toString());
          if (!r.startsWith("ERR:")) {
            int unread = new org.json.JSONObject(r).optInt("unread", 0);
            if (lastUnread >= 0 && unread > lastUnread) alert(unread);
            lastUnread = unread;
          }
        }
      } catch (Exception e) { }
      try { Thread.sleep(45000); } catch (InterruptedException e) { return; }
    }
  }

  private void alert(int unread) {
    Intent i = new Intent(this, MainActivity.class);
    i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    PendingIntent pi = PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, "aman_alerts")
        .setContentTitle("أمان — عندك إشعار جديد")
        .setContentText(unread == 1 ? "في إشعار جديد" : "عندك " + unread + " إشعارات")
        .setSmallIcon(android.R.drawable.ic_dialog_info)
        .setContentIntent(pi)
        .setAutoCancel(true)
        .build();
    ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(12, n);
  }

  public void onDestroy() { alive = false; super.onDestroy(); }

  public int onStartCommand(Intent i, int f, int s) { return START_STICKY; }

  public IBinder onBind(Intent i) { return null; }
}
