package com.aman.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.IBinder;

import org.json.JSONObject;

/**
 * خدمة إشعارات «أمان».
 * بتسأل السيرفر بتاعنا كل ٤٥ ثانية عن عدد الإشعارات غير المقروءة،
 * وأول ما العدد يزيد بتطلع إشعار محلي. مفيش أي خدمة خارجية ومفيش محتوى بيطلع برّه سيرفرنا.
 */
public class NotifyService extends Service {
  public static final String CH_ALERTS = "aman_alerts";
  public static final String CH_ONGOING = "aman_service";
  public static final int ID_ONGOING = 11;
  public static final int ID_ALERT = 12;

  private volatile boolean running = true;
  private int lastUnread = -1;

  public void onCreate() {
    super.onCreate();
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    nm.createNotificationChannel(new NotificationChannel(CH_ONGOING, "خدمة أمان", NotificationManager.IMPORTANCE_MIN));
    nm.createNotificationChannel(new NotificationChannel(CH_ALERTS, "إشعارات أمان", NotificationManager.IMPORTANCE_HIGH));
    Notification n = new Notification.Builder(this, CH_ONGOING)
        .setContentTitle("أمان شغال")
        .setContentText("بيوصلك إشعار أول ما ييجي جديد")
        .setSmallIcon(android.R.drawable.ic_dialog_info)
        .setOngoing(true)
        .build();
    startForeground(ID_ONGOING, n);
    new Thread(new Runnable() { public void run() { loop(); } }).start();
  }

  private void loop() {
    SharedPreferences sp = getSharedPreferences("aman", MODE_PRIVATE);
    while (running) {
      try {
        String tok = sp.getString("token", "");
        if (tok != null && tok.length() > 5) {
          JSONObject o = new JSONObject();
          o.put("p_token", tok);
          String r = Net.post("aman_crm_notifs", o.toString());
          if (!r.startsWith("ERR:")) {
            JSONObject j = new JSONObject(r);
            int unread = j.optInt("unread", 0);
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
    i.putExtra("go", "notifs");
    i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    PendingIntent pi = PendingIntent.getActivity(this, 0, i,
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, CH_ALERTS)
        .setContentTitle("أمان — عندك إشعار جديد")
        .setContentText(unread == 1 ? "في إشعار جديد" : "عندك " + unread + " إشعارات")
        .setSmallIcon(android.R.drawable.ic_dialog_info)
        .setContentIntent(pi)
        .setAutoCancel(true)
        .build();
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    nm.notify(ID_ALERT, n);
  }

  public int onStartCommand(Intent i, int f, int s) { return START_STICKY; }
  public void onDestroy() { running = false; super.onDestroy(); }
  public IBinder onBind(Intent i) { return null; }
}
