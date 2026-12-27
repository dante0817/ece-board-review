package ph.topnotch.eceboardreviewer;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MathMockDraftPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
