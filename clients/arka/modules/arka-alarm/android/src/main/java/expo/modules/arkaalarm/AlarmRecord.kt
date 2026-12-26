package expo.modules.arkaalarm

import org.json.JSONArray
import org.json.JSONObject

private const val ID_KEY = "id"
private const val HOUR_KEY = "hour"
private const val MINUTE_KEY = "minute"
private const val WEEKDAYS_KEY = "weekdays"
private const val SOUND_PATH_KEY = "soundPath"
private const val TITLE_KEY = "title"
private const val STOP_LABEL_KEY = "stopLabel"
private const val TRIGGER_AT_KEY = "triggerAtMillis"

data class AlarmRecord(
  val id: String,
  val hour: Int,
  val minute: Int,
  val weekdays: List<String>,
  val soundPath: String,
  val title: String,
  val stopLabel: String,
  val triggerAtMillis: Long,
) {
  val isRepeating: Boolean
    get() = weekdays.isNotEmpty()

  fun toJson(): JSONObject = JSONObject()
    .put(ID_KEY, id)
    .put(HOUR_KEY, hour)
    .put(MINUTE_KEY, minute)
    .put(WEEKDAYS_KEY, JSONArray(weekdays))
    .put(SOUND_PATH_KEY, soundPath)
    .put(TITLE_KEY, title)
    .put(STOP_LABEL_KEY, stopLabel)
    .put(TRIGGER_AT_KEY, triggerAtMillis)

  fun toJavaScript(): Map<String, Any> = mapOf(
    ID_KEY to id,
    HOUR_KEY to hour,
    MINUTE_KEY to minute,
    WEEKDAYS_KEY to weekdays,
    TRIGGER_AT_KEY to triggerAtMillis.toDouble(),
  )

  companion object {
    fun fromJson(json: JSONObject): AlarmRecord {
      val weekdaysJson = json.getJSONArray(WEEKDAYS_KEY)
      return AlarmRecord(
        id = json.getString(ID_KEY),
        hour = json.getInt(HOUR_KEY),
        minute = json.getInt(MINUTE_KEY),
        weekdays = (0 until weekdaysJson.length()).map { index -> weekdaysJson.getString(index) },
        soundPath = json.getString(SOUND_PATH_KEY),
        title = json.getString(TITLE_KEY),
        stopLabel = json.getString(STOP_LABEL_KEY),
        triggerAtMillis = json.getLong(TRIGGER_AT_KEY),
      )
    }
  }
}
