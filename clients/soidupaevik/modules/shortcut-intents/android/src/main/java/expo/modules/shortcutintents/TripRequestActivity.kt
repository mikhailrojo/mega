package expo.modules.shortcutintents

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle

private const val TRIP_ACTION_EXTRA = "omaautoTripAction"

class TripRequestActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val action = intent.getStringExtra(TRIP_ACTION_EXTRA)
    if (action == START_ACTION || action == END_ACTION) {
      val request = ShortcutRequestStore.getAddedRequest(this, action)
      ShortcutIntentsModule.activeModule?.setRequestSent(request)
    }
    packageManager.getLaunchIntentForPackage(packageName)?.let { launchIntent ->
      startActivity(launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED))
    }
    finish()
  }

  companion object {
    internal fun getIntent(context: Context, action: String): Intent =
      Intent(context, TripRequestActivity::class.java)
        .setAction(Intent.ACTION_VIEW)
        .putExtra(TRIP_ACTION_EXTRA, action)
  }
}
