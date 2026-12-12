package com.aman.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.content.Intent;
import android.net.Uri;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 30)
public class ShareBridgeTest {

  private static final byte[] PNG = new byte[]{(byte)0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0};

  @Test public void trustedPageOnly() {
    assertTrue(MainActivity.isTrustedPage("https://sohag-properties.github.io/aman/index.html"));
    assertTrue(MainActivity.isTrustedPage("https://sohag-properties.github.io/aman/"));
    assertFalse("موقع تاني مرفوض", MainActivity.isTrustedPage("https://evil.example/aman/"));
    assertFalse("http مرفوض", MainActivity.isTrustedPage("http://sohag-properties.github.io/aman/"));
    assertFalse("مسار مختلف مرفوض", MainActivity.isTrustedPage("https://sohag-properties.github.io/other/"));
    assertFalse(MainActivity.isTrustedPage(null));
  }

  @Test public void sharePayloadValidation() {
    assertNull(MainActivity.validateShare("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", PNG));
    assertEquals("نوع الصورة غير مدعوم", MainActivity.validateShare("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", new byte[]{1,2,3,4,5,6,7,8,9}));
    assertEquals("مفيش صورة للمشاركة", MainActivity.validateShare("", PNG));
    byte[] big = new byte[MainActivity.MAX_SHARE_BYTES + 1];
    big[0]=(byte)0x89; big[1]=0x50; big[2]=0x4E; big[3]=0x47;
    assertEquals("الصورة أكبر من الحد المسموح", MainActivity.validateShare("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", big));
  }

  @Test public void shareIntentCarriesImageAndText() throws Exception {
    MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
    Intent chooser = a.buildShareIntent(PNG, "نص الإعلان");
    assertNotNull(chooser);
    assertEquals(Intent.ACTION_CHOOSER, chooser.getAction());
    Intent send = (Intent) chooser.getParcelableExtra(Intent.EXTRA_INTENT);
    assertNotNull(send);
    assertEquals(Intent.ACTION_SEND, send.getAction());
    assertEquals("image/png", send.getType());
    assertEquals("نص الإعلان", send.getStringExtra(Intent.EXTRA_TEXT));
    Uri stream = (Uri) send.getParcelableExtra(Intent.EXTRA_STREAM);
    assertNotNull("لازم يكون فيه ملف صورة مرفق", stream);
    assertEquals("content", stream.getScheme());
    assertTrue("لازم إذن قراءة للملف", (send.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0);
  }

  @Test public void externalLinksIncludeTelAndWhatsApp() {
    assertTrue("tel لازم يفتح بره", MainActivity.externalUrl("tel:+201070039994"));
    assertTrue("wa.me لازم يفتح بره", MainActivity.externalUrl("https://wa.me/201070039994?text=hi"));
    assertTrue("mailto", MainActivity.externalUrl("mailto:a@b.c"));
    assertTrue("whatsapp scheme", MainActivity.externalUrl("whatsapp://send?phone=201070039994"));
    assertFalse("صفحة الموقع تفضل جوه التطبيق", MainActivity.externalUrl("https://sohag-properties.github.io/aman/index.html"));
    assertFalse("سوبابيز تفضل جوه", MainActivity.externalUrl("https://nfjofcshfnemunbanhry.supabase.co/rest/v1/rpc/x"));
  }
}
