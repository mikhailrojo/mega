package expo.modules.arkaalarm

import android.content.Context
import org.json.JSONArray

private const val PREFERENCES_NAME = "arka_alarms"
private const val ALARMS_KEY = "alarms"
private const val EMPTY_JSON_ARRAY = "[]"

object AlarmStore {
  @Volatile
  var onChange: (() -> Unit)? = null

  @Synchronized
  fun getAlarms(context: Context): List<AlarmRecord> {
    val alarmsJson = JSONArray(
      context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE).getString(ALARMS_KEY, EMPTY_JSON_ARRAY),
    )
    return (0 until alarmsJson.length()).map { index -> AlarmRecord.fromJson(alarmsJson.getJSONObject(index)) }
  }

  fun getAlarm(context: Context, alarmId: String): AlarmRecord? =
    getAlarms(context).firstOrNull { alarm -> alarm.id == alarmId }

  @Synchronized
  fun setAlarms(context: Context, alarms: List<AlarmRecord>) {
    context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
      .edit()
      .putString(ALARMS_KEY, JSONArray(alarms.map { alarm -> alarm.toJson() }).toString())
      .commit()
    onChange?.invoke()
  }

  @Synchronized
  fun setAlarm(context: Context, alarm: AlarmRecord) {
    val existingAlarms = getAlarms(context)
    val isExisting = existingAlarms.any { existingAlarm -> existingAlarm.id == alarm.id }
    setAlarms(
      context,
      if (isExisting) {
        existingAlarms.map { existingAlarm -> if (existingAlarm.id == alarm.id) alarm else existingAlarm }
      } else {
        existingAlarms + alarm
      },
    )
  }

  @Synchronized
  fun setAlarmRemoved(context: Context, alarmId: String) {
    setAlarms(context, getAlarms(context).filter { alarm -> alarm.id != alarmId })
  }
}
