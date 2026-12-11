package com.aman.tracker;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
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
  }

  public int onStartCommand(Intent i, int f, int s) { return START_STICKY; }

  public IBinder onBind(Intent i) { return null; }
}
