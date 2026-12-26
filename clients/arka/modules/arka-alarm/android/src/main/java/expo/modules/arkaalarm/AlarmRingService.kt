package expo.modules.arkaalarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import java.io.File

const val ACTION_RING_FINISHED = "expo.modules.arkaalarm.RING_FINISHED"

private const val ACTION_STOP = "expo.modules.arkaalarm.STOP"
private const val CHANNEL_ID = "arka_alarm_ring"
private const val NOTIFICATION_ID = 7301
private const val STOP_REQUEST_CODE = 1
private const val RING_REQUEST_CODE = 2
private const val MAX_RING_MILLIS = 10L * 60L * 1000L

class AlarmRingService : Service() {
  private var mediaPlayer: MediaPlayer? = null
  private val stopHandler = Handler(Looper.getMainLooper())
  private val stopRunnable = Runnable { setRingStopped() }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent == null || intent.action == ACTION_STOP) {
      setRingStopped()
      return START_NOT_STICKY
    }
    val title = intent.getStringExtra(EXTRA_TITLE).orEmpty()
    val stopLabel = intent.getStringExtra(EXTRA_STOP_LABEL).orEmpty()
    ServiceCompat.startForeground(
      this,
      NOTIFICATION_ID,
      getRingNotification(title, stopLabel),
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK else 0,
    )
    setPlaybackStarted(intent.getStringExtra(EXTRA_SOUND_PATH).orEmpty())
    stopHandler.removeCallbacks(stopRunnable)
    stopHandler.postDelayed(stopRunnable, MAX_RING_MILLIS)
    return START_NOT_STICKY
  }

  override fun onDestroy() {
    stopHandler.removeCallbacks(stopRunnable)
    setPlaybackReleased()
    super.onDestroy()
  }

  private fun getRingNotification(title: String, stopLabel: String): Notification {
    val notificationManager = getSystemService(NotificationManager::class.java)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      notificationManager.createNotificationChannel(
        NotificationChannel(CHANNEL_ID, applicationInfo.loadLabel(packageManager), NotificationManager.IMPORTANCE_HIGH).apply {
          setSound(null, null)
        },
      )
    }
    val ringIntent = PendingIntent.getActivity(
      this,
      RING_REQUEST_CODE,
      AlarmRingActivity.getIntent(this, title, stopLabel),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val stopIntent = PendingIntent.getService(
      this,
      STOP_REQUEST_CODE,
      Intent(this, AlarmRingService::class.java).setAction(ACTION_STOP),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setContentTitle(title)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setContentIntent(ringIntent)
      .setFullScreenIntent(ringIntent, true)
      .addAction(0, stopLabel, stopIntent)
      .build()
  }

  private fun getSoundUris(soundPath: String): List<Uri> {
    val soundFile = File(soundPath)
    val defaultAlarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
    return listOfNotNull(if (soundFile.exists()) Uri.fromFile(soundFile) else null, defaultAlarmUri)
  }

  private fun getPreparedPlayer(soundUri: Uri): MediaPlayer? {
    val player = MediaPlayer()
    return try {
      player.setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_ALARM)
          .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
          .build(),
      )
      player.setWakeMode(applicationContext, PowerManager.PARTIAL_WAKE_LOCK)
      player.setDataSource(applicationContext, soundUri)
      player.isLooping = true
      player.prepare()
      player
    } catch (exception: Exception) {
      player.release()
      null
    }
  }

  private fun setPlaybackStarted(soundPath: String) {
    setPlaybackReleased()
    mediaPlayer = getSoundUris(soundPath).firstNotNullOfOrNull { soundUri -> getPreparedPlayer(soundUri) }
    mediaPlayer?.start()
  }

  private fun setPlaybackReleased() {
    mediaPlayer?.release()
    mediaPlayer = null
  }

  private fun setRingStopped() {
    stopHandler.removeCallbacks(stopRunnable)
    setPlaybackReleased()
    sendBroadcast(Intent(ACTION_RING_FINISHED).setPackage(packageName))
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  companion object {
    fun setRingStarted(context: Context, alarmId: String, title: String, soundPath: String, stopLabel: String) {
      ContextCompat.startForegroundService(
        context,
        Intent(context, AlarmRingService::class.java)
          .putExtra(EXTRA_ALARM_ID, alarmId)
          .putExtra(EXTRA_TITLE, title)
          .putExtra(EXTRA_SOUND_PATH, soundPath)
          .putExtra(EXTRA_STOP_LABEL, stopLabel),
      )
    }

    fun setRingStopRequested(context: Context) {
      context.startService(Intent(context, AlarmRingService::class.java).setAction(ACTION_STOP))
    }
  }
}
