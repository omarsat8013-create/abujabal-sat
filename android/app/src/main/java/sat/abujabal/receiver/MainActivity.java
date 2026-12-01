package sat.abujabal.receiver;

import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import com.chaquo.python.PyObject;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;
import org.json.JSONObject;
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
    private static final int PICK = 77;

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
        if (!Python.isStarted()) Python.start(new AndroidPlatform(this));
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        Button b = new Button(this);
        b.setText("تحليل ملف قنوات بالمحرك (من غير نت)");
        b.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, PICK);
            }
        });
        root.addView(b, new LinearLayout.LayoutParams(-1, -2));
        root.addView(webView, new LinearLayout.LayoutParams(-1, 0, 1f));
        setContentView(root);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || res != RESULT_OK || data == null || data.getData() == null) return;
        String out;
        try {
            Uri u = data.getData();
            InputStream in = getContentResolver().openInputStream(u);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            in.close();
            byte[] bytes = bo.toByteArray();
            PyObject m = Python.getInstance().getModule("engine.android_bridge");
            String js = m.callAttr("probe_json", bytes, u.getLastPathSegment()).toString();
            JSONObject j = new JSONObject(js);
            out = "الحجم: " + bytes.length + " بايت\n\n" + j.toString(2)
                + "\n\nمتجربتش على جهاز: ده تحليل ملف بس، مفيش إرسال لأي رسيفر.";
        } catch (Throwable t) {
            out = "فشلت القراءة: " + t;
        }
        TextView tv = new TextView(this);
        tv.setText(out);
        tv.setTextIsSelectable(true);
        tv.setPadding(32, 32, 32, 32);
        android.widget.ScrollView sv = new android.widget.ScrollView(this);
        sv.addView(tv);
        new AlertDialog.Builder(this).setTitle("نتيجة المحرك").setView(sv)
            .setPositiveButton("تمام", null).show();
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
