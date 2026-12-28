package expo.modules.shortcutintents

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

internal const val START_ACTION = "start"
internal const val END_ACTION = "end"
internal const val TRIP_ACTIVE_KEY = "isTripActive"
internal const val START_LABEL_KEY = "startLabel"
internal const val END_LABEL_KEY = "endLabel"
internal const val TILE_ADDED_KEY = "isTileAdded"

private const val PREFERENCES_NAME = "omaauto_shortcut_intents"
private const val REQUESTS_KEY = "requests"
private const val LAST_RUN_AT_KEY = "lastRunAt"
private const val EMPTY_REQUESTS = "[]"
private const val ID_FIELD = "id"
private const val ACTION_FIELD = "action"
private const val REQUESTED_AT_FIELD = "requestedAt"

internal data class ShortcutRequest(val id: String, val action: String, val requestedAt: Long) {
  fun toMap(): Map<String, Any> = mapOf(ID_FIELD to id, ACTION_FIELD to action, REQUESTED_AT_FIELD to requestedAt.toDouble())

  fun toJson(): JSONObject = JSONObject().put(ID_FIELD, id).put(ACTION_FIELD, action).put(REQUESTED_AT_FIELD, requestedAt)
}

internal object ShortcutRequestStore {
  fun getPreferences(context: Context): SharedPreferences = context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)

  fun getRequests(context: Context): List<ShortcutRequest> {
    val requestsJson = JSONArray(getPreferences(context).getString(REQUESTS_KEY, EMPTY_REQUESTS))
    return (0 until requestsJson.length())
      .map { index -> requestsJson.getJSONObject(index) }
      .map { requestJson -> ShortcutRequest(requestJson.getString(ID_FIELD), requestJson.getString(ACTION_FIELD), requestJson.getLong(REQUESTED_AT_FIELD)) }
  }

  private fun setRequests(context: Context, requests: List<ShortcutRequest>) {
    val requestsJson = requests.fold(JSONArray()) { json, request -> json.put(request.toJson()) }
    getPreferences(context).edit().putString(REQUESTS_KEY, requestsJson.toString()).commit()
  }

  fun getAddedRequest(context: Context, action: String): ShortcutRequest {
    val request = ShortcutRequest(UUID.randomUUID().toString(), action, System.currentTimeMillis())
    setRequests(context, getRequests(context) + request)
    getPreferences(context).edit().putLong(LAST_RUN_AT_KEY, request.requestedAt).commit()
    return request
  }

  fun setRequestRemoved(context: Context, requestId: String) {
    setRequests(context, getRequests(context).filterNot { request -> request.id == requestId })
  }

  fun getLastRunAt(context: Context): Long? = getPreferences(context).getLong(LAST_RUN_AT_KEY, 0L).takeIf { lastRunAt -> lastRunAt > 0L }
}
