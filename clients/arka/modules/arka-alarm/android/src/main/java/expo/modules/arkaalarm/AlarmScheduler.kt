package expo.modules.arkaalarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build

const val EXTRA_ALARM_ID = "expo.modules.arkaalarm.ALARM_ID"
const val EXTRA_TITLE = "expo.modules.arkaalarm.TITLE"
const val EXTRA_SOUND_PATH = "expo.modules.arkaalarm.SOUND_PATH"
const val EXTRA_STOP_LABEL = "expo.modules.arkaalarm.STOP_LABEL"

private const val ALARM_URI_PREFIX = "arka-alarm://"
private const val SHOW_REQUEST_CODE = 0

object AlarmScheduler {
  private fun getAlarmManager(context: Context): AlarmManager =
    context.getSystemService(AlarmManager::class.java)

  private fun getFireIntent(context: Context, alarm: AlarmRecord): PendingIntent =
    PendingIntent.getBroadcast(
      context,
      alarm.id.hashCode(),
      Intent(context, AlarmReceiver::class.java)
        .setData(Uri.parse("$ALARM_URI_PREFIX${alarm.id}"))
        .putExtra(EXTRA_ALARM_ID, alarm.id)
        .putExtra(EXTRA_TITLE, alarm.title)
        .putExtra(EXTRA_SOUND_PATH, alarm.soundPath)
        .putExtra(EXTRA_STOP_LABEL, alarm.stopLabel),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

  private fun getShowIntent(context: Context): PendingIntent =
    PendingIntent.getActivity(
      context,
      SHOW_REQUEST_CODE,
      context.packageManager.getLaunchIntentForPackage(context.packageName)
        ?: Intent(context, AlarmRingActivity::class.java),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

  private fun setAlarmClock(context: Context, alarm: AlarmRecord) {
    getAlarmManager(context).setAlarmClock(
      AlarmManager.AlarmClockInfo(alarm.triggerAtMillis, getShowIntent(context)),
      getFireIntent(context, alarm),
    )
  }

  fun getCanScheduleExactAlarms(context: Context): Boolean =
    Build.VERSION.SDK_INT < Build.VERSION_CODES.S || getAlarmManager(context).canScheduleExactAlarms()

  fun setAlarmCreated(context: Context, alarm: AlarmRecord): AlarmRecord {
    setAlarmClock(context, alarm)
    AlarmStore.setAlarm(context, alarm)
    return alarm
  }

  fun setAlarmRemoved(context: Context, alarmId: String) {
    AlarmStore.getAlarm(context, alarmId)?.let { alarm -> getAlarmManager(context).cancel(getFireIntent(context, alarm)) }
    AlarmStore.setAlarmRemoved(context, alarmId)
  }

  fun setAlarmFired(context: Context, alarmId: String) {
    val firedAlarm = AlarmStore.getAlarm(context, alarmId) ?: return
    if (!firedAlarm.isRepeating) {
      AlarmStore.setAlarmRemoved(context, alarmId)
      return
    }
    val nowMillis = maxOf(System.currentTimeMillis(), firedAlarm.triggerAtMillis)
    setAlarmCreated(
      context,
      firedAlarm.copy(
        triggerAtMillis = getNextTriggerAtMillis(firedAlarm.hour, firedAlarm.minute, firedAlarm.weekdays, nowMillis),
      ),
    )
  }

  fun setAllAlarmsRescheduled(context: Context) {
    val nowMillis = System.currentTimeMillis()
    val activeAlarms = AlarmStore.getAlarms(context)
      .filter { alarm -> alarm.isRepeating || alarm.triggerAtMillis > nowMillis }
      .map { alarm ->
        alarm.copy(triggerAtMillis = getNextTriggerAtMillis(alarm.hour, alarm.minute, alarm.weekdays, nowMillis))
      }
    if (getCanScheduleExactAlarms(context)) {
      activeAlarms.forEach { alarm -> setAlarmClock(context, alarm) }
    }
    AlarmStore.setAlarms(context, activeAlarms)
  }
}
