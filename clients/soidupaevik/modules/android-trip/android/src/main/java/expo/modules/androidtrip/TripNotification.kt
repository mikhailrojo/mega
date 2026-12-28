package expo.modules.androidtrip

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.service.notification.StatusBarNotification
import androidx.core.app.NotificationCompat

private const val OWN_NOTIFICATION_TAG = "omaauto-trip"
private const val OWN_NOTIFICATION_ID = 7301
private const val OWN_CHANNEL_ID = "trip-in-progress"
private const val OWN_CHANNEL_NAME = "Oma Auto"
private const val SERVICE_CHANNEL_SEPARATOR = ":"
private const val NOTIFICATION_ICON_NAME = "notification_icon"
private const val DRAWABLE_TYPE = "drawable"
private const val CONTENT_REQUEST_CODE = 7302
private const val SERVICE_RETRY_DELAY_MS = 1500L

internal data class TripNotificationContent(
  val title: String,
  val text: String,
  val chipText: String,
  val startedAt: Long,
  val taskName: String,
)

internal class TripNotification(private val context: Context) {
  private val notificationManager: NotificationManager
    get() = context.getSystemService(NotificationManager::class.java)

  private val handler = Handler(Looper.getMainLooper())

  fun setShown(content: TripNotificationContent) {
    val serviceNotification = getServiceNotification(content.taskName)
    if (serviceNotification != null) {
      notificationManager.notify(serviceNotification.id, getBuiltNotification(content, serviceNotification.notification.channelId))
      notificationManager.cancel(OWN_NOTIFICATION_TAG, OWN_NOTIFICATION_ID)
      return
    }
    setOwnChannelCreated()
    notificationManager.notify(OWN_NOTIFICATION_TAG, OWN_NOTIFICATION_ID, getBuiltNotification(content, OWN_CHANNEL_ID))
    handler.removeCallbacksAndMessages(null)
    handler.postDelayed({ setMovedToService(content) }, SERVICE_RETRY_DELAY_MS)
  }

  fun setHidden() {
    handler.removeCallbacksAndMessages(null)
    notificationManager.cancel(OWN_NOTIFICATION_TAG, OWN_NOTIFICATION_ID)
  }

  private fun setMovedToService(content: TripNotificationContent) {
    val serviceNotification = getServiceNotification(content.taskName) ?: return
    val isOwnShown = notificationManager.activeNotifications.any { notification -> notification.tag == OWN_NOTIFICATION_TAG && notification.id == OWN_NOTIFICATION_ID }
    if (!isOwnShown) {
      return
    }
    notificationManager.notify(serviceNotification.id, getBuiltNotification(content, serviceNotification.notification.channelId))
    notificationManager.cancel(OWN_NOTIFICATION_TAG, OWN_NOTIFICATION_ID)
  }

  private fun getServiceNotification(taskName: String): StatusBarNotification? =
    notificationManager.activeNotifications.firstOrNull { statusBarNotification ->
      val notification = statusBarNotification.notification
      notification.channelId?.endsWith(SERVICE_CHANNEL_SEPARATOR + taskName) == true &&
        notification.flags and Notification.FLAG_FOREGROUND_SERVICE != 0
    }

  private fun setOwnChannelCreated() {
    if (notificationManager.getNotificationChannel(OWN_CHANNEL_ID) != null) {
      return
    }
    val channel = NotificationChannel(OWN_CHANNEL_ID, OWN_CHANNEL_NAME, NotificationManager.IMPORTANCE_LOW).apply {
      setSound(null, null)
      enableVibration(false)
    }
    notificationManager.createNotificationChannel(channel)
  }

  private fun getBuiltNotification(content: TripNotificationContent, channelId: String): Notification =
    NotificationCompat.Builder(context, channelId)
      .setSmallIcon(getSmallIconId())
      .setContentTitle(content.title)
      .setContentText(content.text)
      .setShortCriticalText(content.chipText)
      .setRequestPromotedOngoing(true)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setWhen(content.startedAt)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setCategory(NotificationCompat.CATEGORY_PROGRESS)
      .setContentIntent(getContentIntent())
      .build()

  private fun getContentIntent(): PendingIntent? {
    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    return PendingIntent.getActivity(context, CONTENT_REQUEST_CODE, launchIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  }

  private fun getSmallIconId(): Int {
    val notificationIconId = context.resources.getIdentifier(NOTIFICATION_ICON_NAME, DRAWABLE_TYPE, context.packageName)
    return if (notificationIconId != 0) notificationIconId else context.applicationInfo.icon
  }
}
