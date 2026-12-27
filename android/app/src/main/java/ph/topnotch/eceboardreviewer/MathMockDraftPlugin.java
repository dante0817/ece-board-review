package ph.topnotch.eceboardreviewer;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

@CapacitorPlugin(name = "MathMockDraft")
public final class MathMockDraftPlugin extends Plugin {
    private static final String DRAFT = "active_attempt";

    private SharedPreferences storage() {
        return getContext().getSharedPreferences("math_mock", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void read(PluginCall call) {
        String draft = storage().getString(DRAFT, null);
        JSObject result = new JSObject();
        result.put("value", draft == null ? JSONObject.NULL : draft);
        call.resolve(result);
    }

    @PluginMethod
    public void write(PluginCall call) {
        String draft = call.getString("value");
        if (draft == null || draft.length() > 128_000) {
            call.reject("Invalid Math mock draft.");
            return;
        }
        if (storage().edit().putString(DRAFT, draft).commit()) call.resolve();
        else call.reject("Could not save the Math mock draft.");
    }

    @PluginMethod
    public void clear(PluginCall call) {
        if (storage().edit().remove(DRAFT).commit()) call.resolve();
        else call.reject("Could not clear the Math mock draft.");
    }
}
