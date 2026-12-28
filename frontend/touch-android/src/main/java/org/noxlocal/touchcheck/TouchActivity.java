package org.noxlocal.touchcheck;

import android.app.Activity;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

public final class TouchActivity extends Activity {
    private WebView board;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        String page;
        try (InputStream input = getAssets().open("nox-touch.html")) {
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] chunk = new byte[8192];
            int count;
            while ((count = input.read(chunk)) != -1) bytes.write(chunk, 0, count);
            page = Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP);
        } catch (IOException unavailable) {
            TextView error = new TextView(this);
            error.setText("Test indisponible. Vérifie le fichier embarqué.");
            setContentView(error);
            return;
        }

        FrameLayout root = new FrameLayout(this);
        root.setFitsSystemWindows(true);
        board = new WebView(this);
        board.setBackgroundColor(0xff070f21);
        WebSettings settings = board.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        board.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return true;
            }
        });
        root.addView(board);
        setContentView(root);
        // Only the bundled page, with no external origin, intent input or JS bridge.
        board.loadData(page, "text/html", "base64");
    }

    @Override protected void onDestroy() {
        if (board != null) {
            ((FrameLayout) board.getParent()).removeView(board);
            board.destroy();
        }
        super.onDestroy();
    }
}
