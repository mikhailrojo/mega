package expo.modules.arkaalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val alarmId = intent.getStringExtra(EXTRA_ALARM_ID) ?: return
    AlarmRingService.setRingStarted(
      context,
      alarmId,
      intent.getStringExtra(EXTRA_TITLE).orEmpty(),
      intent.getStringExtra(EXTRA_SOUND_PATH).orEmpty(),
      intent.getStringExtra(EXTRA_STOP_LABEL).orEmpty(),
    )
    AlarmScheduler.setAlarmFired(context, alarmId)
  }
}
