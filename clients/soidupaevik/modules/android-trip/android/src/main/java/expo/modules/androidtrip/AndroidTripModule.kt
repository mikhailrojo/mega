package expo.modules.androidtrip

import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Locale

class AndroidTripModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext)

  private val tripNotification by lazy { TripNotification(context) }

  override fun definition() = ModuleDefinition {
    Name("AndroidTrip")

    Function("setTripNotificationShown") { title: String, text: String, chipText: String, startedAt: Double, taskName: String ->
      tripNotification.setShown(TripNotificationContent(title, text, chipText, startedAt.toLong(), taskName))
    }

    Function("setTripNotificationHidden") {
      tripNotification.setHidden()
    }

    Function("getIsLiveUpdateAllowed") {
      NotificationManagerCompat.from(context).canPostPromotedNotifications()
    }

    Function("getIsIgnoringBatteryOptimizations") {
      context.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(context.packageName)
    }

    Function("setBatterySettingsOpened") {
      context.startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    Function("getManufacturer") {
      Build.MANUFACTURER.lowercase(Locale.ROOT)
    }
  }
}
