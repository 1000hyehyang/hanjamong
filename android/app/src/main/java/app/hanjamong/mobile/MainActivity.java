package app.hanjamong.mobile;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    private static final long SPLASH_TIMEOUT_MS = 3000;
    private boolean firstFrameReady;
    private SplashScreenViewProvider launchView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        bridgeBuilder.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                if (firstFrameReady) return;
                webView.postVisualStateCallback(0, new WebView.VisualStateCallback() {
                    @Override
                    public void onComplete(long requestId) {
                        firstFrameReady = true;
                        hideSplash();
                    }
                });
            }
        });
        super.onCreate(savedInstanceState);

        // Let the WebView draw behind the logo. Always release it on load failure too.
        splash.setOnExitAnimationListener(view -> {
            launchView = view;
            if (firstFrameReady) hideSplash();
            else view.getView().postDelayed(this::hideSplash, SPLASH_TIMEOUT_MS);
        });
    }

    private void hideSplash() {
        if (launchView == null) return;
        launchView.remove();
        launchView = null;
    }
}
