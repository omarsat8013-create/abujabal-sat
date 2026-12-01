package sat.abujabal.receiver;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.appcompat.app.AppCompatActivity;

/**
 * SHATER RECEIVER TOOL — غلاف WebView.
 *
 * الهيكل بس: بيفتح نفس واجهة الويب. مفيش محرك بايثون جوه التطبيق في المرحلة دي،
 * ومفيش أي وصول لملفات الجهاز من غير إذن المستخدم (مرحلة 10).
 */
public class MainActivity extends AppCompatActivity {

    private static final String START_URL = "https://omarsat8013-create.github.io/abujabal-sat/";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        webView.setWebViewClient(new WebViewClient());
        webView.loadUrl(START_URL);
        setContentView(webView);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
