package expo.modules.shortcutintents

import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

private const val TILE_SUBTITLE = "Oma Auto"
private const val DEFAULT_START_LABEL = "Start trip"
private const val DEFAULT_END_LABEL = "End trip"
private const val START_REQUEST_CODE = 41
private const val END_REQUEST_CODE = 42

class TripTileService : TileService() {
  private val isTripActive: Boolean
    get() = ShortcutRequestStore.getPreferences(this).getBoolean(TRIP_ACTIVE_KEY, false)

  override fun onStartListening() {
    super.onStartListening()
    setTileShown()
  }

  override fun onTileAdded() {
    super.onTileAdded()
    ShortcutRequestStore.getPreferences(this).edit().putBoolean(TILE_ADDED_KEY, true).apply()
    setTileShown()
  }

  override fun onTileRemoved() {
    super.onTileRemoved()
    ShortcutRequestStore.getPreferences(this).edit().putBoolean(TILE_ADDED_KEY, false).apply()
  }

  override fun onClick() {
    super.onClick()
    val action = if (isTripActive) END_ACTION else START_ACTION
    val intent = TripRequestActivity.getIntent(this, action)
    if (isLocked) {
      unlockAndRun { setRequestActivityStarted(intent, action) }
      return
    }
    setRequestActivityStarted(intent, action)
  }

  private fun setRequestActivityStarted(intent: Intent, action: String) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      val requestCode = if (action == END_ACTION) END_REQUEST_CODE else START_REQUEST_CODE
      startActivityAndCollapse(PendingIntent.getActivity(this, requestCode, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
      return
    }
    @Suppress("DEPRECATION")
    startActivityAndCollapse(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  private fun setTileShown() {
    val tile = qsTile ?: return
    val preferences = ShortcutRequestStore.getPreferences(this)
    val isActive = isTripActive
    tile.label = if (isActive) {
      preferences.getString(END_LABEL_KEY, null) ?: DEFAULT_END_LABEL
    } else {
      preferences.getString(START_LABEL_KEY, null) ?: DEFAULT_START_LABEL
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      tile.subtitle = TILE_SUBTITLE
    }
    tile.state = if (isActive) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
    tile.updateTile()
  }
}
