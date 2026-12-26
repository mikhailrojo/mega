package expo.modules.arkaalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

private val RESCHEDULE_ACTIONS = setOf(
  Intent.ACTION_BOOT_COMPLETED,
  Intent.ACTION_TIME_CHANGED,
  Intent.ACTION_TIMEZONE_CHANGED,
  Intent.ACTION_MY_PACKAGE_REPLACED,
)

class RescheduleReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action in RESCHEDULE_ACTIONS) {
      AlarmScheduler.setAllAlarmsRescheduled(context)
    }
  }
}
