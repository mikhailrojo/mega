package expo.modules.arkaalarm

import android.Manifest
import android.content.Context
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

private const val ALARMS_CHANGE_EVENT = "onAlarmsChange"

class AlarmRequest : Record {
  @Field
  val id: String = ""

  @Field
  val hour: Int = 0

  @Field
  val minute: Int = 0

  @Field
  val weekdays: List<String> = emptyList()

  @Field
  val soundPath: String = ""

  @Field
  val title: String = ""

  @Field
  val stopLabel: String = ""
}

class ArkaAlarmModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.AppContextLost()

  override fun definition() = ModuleDefinition {
    Name("ArkaAlarm")

    Events(ALARMS_CHANGE_EVENT)

    OnCreate {
      AlarmStore.onChange = { sendEvent(ALARMS_CHANGE_EVENT, mapOf<String, Any>()) }
    }

    OnDestroy {
      AlarmStore.onChange = null
    }

    Function("getCanScheduleExactAlarms") {
      AlarmScheduler.getCanScheduleExactAlarms(context)
    }

    AsyncFunction("requestNotificationPermissions") { promise: Promise ->
      Permissions.askForPermissionsWithPermissionsManager(
        appContext.permissions,
        promise,
        Manifest.permission.POST_NOTIFICATIONS,
      )
    }

    AsyncFunction("scheduleAlarm") { request: AlarmRequest ->
      AlarmScheduler.setAlarmCreated(
        context,
        AlarmRecord(
          id = request.id,
          hour = request.hour,
          minute = request.minute,
          weekdays = request.weekdays,
          soundPath = request.soundPath,
          title = request.title,
          stopLabel = request.stopLabel,
          triggerAtMillis = getNextTriggerAtMillis(
            request.hour,
            request.minute,
            request.weekdays,
            System.currentTimeMillis(),
          ),
        ),
      ).toJavaScript()
    }

    AsyncFunction("cancelAlarm") { alarmId: String ->
      AlarmScheduler.setAlarmRemoved(context, alarmId)
    }

    AsyncFunction("getAlarms") {
      AlarmStore.getAlarms(context).map { alarm -> alarm.toJavaScript() }
    }
  }
}
