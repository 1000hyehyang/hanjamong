package app.hanjamong.mobile;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class BundledAssetsTest {
    @Test
    public void packagesOfflineAppWithoutBrowserServiceWorker() throws IOException {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        List<String> files = Arrays.asList(app.getAssets().list("public"));
        assertTrue(files.containsAll(Arrays.asList("index.html", "privacy.html", "assets", "sounds", "fonts")));
        assertFalse(files.contains("sw.js"));
    }
}
