package expo.modules.shortcutintents

import android.app.StatusBarManager
import android.content.ComponentName
import android.content.Context
import android.graphics.drawable.Icon
import android.os.Build
import android.service.quicksettings.TileService
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ShortcutTileModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext)

  private val tileComponent: ComponentName
    get() = ComponentName(context, TripTileService::class.java)

  override fun definition() = ModuleDefinition {
    Name("ShortcutTile")

    Function("setTripState") { isTripActiveUpdate: Boolean?, startLabel: String, endLabel: String ->
      val preferences = ShortcutRequestStore.getPreferences(context)
      val isTripActive = isTripActiveUpdate ?: preferences.getBoolean(TRIP_ACTIVE_KEY, false)
      preferences.edit()
        .putBoolean(TRIP_ACTIVE_KEY, isTripActive)
        .putString(START_LABEL_KEY, startLabel)
        .putString(END_LABEL_KEY, endLabel)
        .apply()
      TileService.requestListeningState(context, tileComponent)
      setLauncherShortcutShown(isTripActive, startLabel, endLabel)
    }

    Function("getIsTileAdded") {
      ShortcutRequestStore.getPreferences(context).getBoolean(TILE_ADDED_KEY, false)
    }

    Function("getIsTileRequestSupported") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
    }

    AsyncFunction("requestTileAdded") { label: String, promise: Promise ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
        promise.resolve(false)
        return@AsyncFunction
      }
      val statusBarManager = context.getSystemService(StatusBarManager::class.java)
      val icon = Icon.createWithResource(context, R.drawable.ic_trip_shortcut)
      statusBarManager.requestAddTileService(tileComponent, label, icon, context.mainExecutor) { resultCode ->
        val isAdded = resultCode == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED ||
          resultCode == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED
        if (isAdded) {
          ShortcutRequestStore.getPreferences(context).edit().putBoolean(TILE_ADDED_KEY, true).apply()
        }
        promise.resolve(isAdded)
      }
    }.runOnQueue(Queues.MAIN)
  }

  private fun setLauncherShortcutShown(isTripActive: Boolean, startLabel: String, endLabel: String) {
    val action = if (isTripActive) END_ACTION else START_ACTION
    val label = if (isTripActive) endLabel else startLabel
    val shortcut = ShortcutInfoCompat.Builder(context, action)
      .setShortLabel(label)
      .setLongLabel(label)
      .setIcon(IconCompat.createWithResource(context, R.drawable.ic_trip_shortcut_launcher))
      .setIntent(TripRequestActivity.getIntent(context, action))
      .build()
    ShortcutManagerCompat.setDynamicShortcuts(context, listOf(shortcut))
  }
}
