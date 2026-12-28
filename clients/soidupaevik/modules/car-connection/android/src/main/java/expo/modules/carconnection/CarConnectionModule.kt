package expo.modules.carconnection

import android.app.UiModeManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CAR_CONNECTION_EVENT = "onCarConnectionChange"

class CarConnectionModule : Module() {
  private var carModeReceiver: BroadcastReceiver? = null

  private val context: Context?
    get() = appContext.reactContext

  override fun definition() = ModuleDefinition {
    Name("CarConnection")

    Events(CAR_CONNECTION_EVENT)

    Function("getIsCarConnected") {
      getIsCarConnected()
    }

    OnStartObserving {
      val receiverContext = context ?: return@OnStartObserving
      val receiver = object : BroadcastReceiver() {
        override fun onReceive(receivedContext: Context, intent: Intent) {
          sendEvent(CAR_CONNECTION_EVENT, mapOf("isConnected" to (intent.action == UiModeManager.ACTION_ENTER_CAR_MODE)))
        }
      }
      val filter = IntentFilter().apply {
        addAction(UiModeManager.ACTION_ENTER_CAR_MODE)
        addAction(UiModeManager.ACTION_EXIT_CAR_MODE)
      }
      ContextCompat.registerReceiver(receiverContext, receiver, filter, ContextCompat.RECEIVER_EXPORTED)
      carModeReceiver = receiver
    }

    OnStopObserving {
      val receiver = carModeReceiver ?: return@OnStopObserving
      context?.unregisterReceiver(receiver)
      carModeReceiver = null
    }
  }

  private fun getIsCarConnected(): Boolean {
    val uiModeManager = context?.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager ?: return false
    return uiModeManager.currentModeType == Configuration.UI_MODE_TYPE_CAR
  }
}
