package expo.modules.carconnection

import android.app.UiModeManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.os.Handler
import android.os.Looper
import androidx.car.app.connection.CarConnection
import androidx.core.content.ContextCompat
import androidx.lifecycle.LiveData
import androidx.lifecycle.Observer
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CAR_CONNECTION_EVENT = "onCarConnectionChange"

class CarConnectionModule : Module() {
  private var carModeReceiver: BroadcastReceiver? = null
  private var projectionType: LiveData<Int>? = null
  private var projectionObserver: Observer<Int>? = null
  private var currentProjectionType = CarConnection.CONNECTION_TYPE_NOT_CONNECTED
  private val mainHandler = Handler(Looper.getMainLooper())

  private val context: Context?
    get() = appContext.reactContext

  override fun definition() = ModuleDefinition {
    Name("CarConnection")

    Events(CAR_CONNECTION_EVENT)

    OnCreate {
      mainHandler.post { setProjectionObserved() }
    }

    OnDestroy {
      mainHandler.post { setProjectionUnobserved() }
    }

    Function("getIsCarConnected") {
      getIsCarConnected()
    }

    OnStartObserving {
      val receiverContext = context ?: return@OnStartObserving
      val receiver = object : BroadcastReceiver() {
        override fun onReceive(receivedContext: Context, intent: Intent) {
          val isCarMode = intent.action == UiModeManager.ACTION_ENTER_CAR_MODE
          sendEvent(CAR_CONNECTION_EVENT, mapOf("isConnected" to (isCarMode || getIsProjecting())))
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

  private fun setProjectionObserved() {
    val observedContext = context ?: return
    val type = CarConnection(observedContext).type
    val observer = Observer<Int> { connectionType ->
      currentProjectionType = connectionType
      sendEvent(CAR_CONNECTION_EVENT, mapOf("isConnected" to getIsCarConnected()))
    }
    type.observeForever(observer)
    projectionType = type
    projectionObserver = observer
  }

  private fun setProjectionUnobserved() {
    val observer = projectionObserver ?: return
    projectionType?.removeObserver(observer)
    projectionType = null
    projectionObserver = null
  }

  private fun getIsProjecting(): Boolean = currentProjectionType != CarConnection.CONNECTION_TYPE_NOT_CONNECTED

  private fun getIsCarMode(): Boolean {
    val uiModeManager = context?.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager ?: return false
    return uiModeManager.currentModeType == Configuration.UI_MODE_TYPE_CAR
  }

  private fun getIsCarConnected(): Boolean = getIsCarMode() || getIsProjecting()
}
