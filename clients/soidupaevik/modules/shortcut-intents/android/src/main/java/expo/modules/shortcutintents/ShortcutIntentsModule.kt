package expo.modules.shortcutintents

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val SHORTCUT_REQUEST_EVENT = "onShortcutRequest"

class ShortcutIntentsModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext)

  override fun definition() = ModuleDefinition {
    Name("ShortcutIntents")

    Events(SHORTCUT_REQUEST_EVENT)

    OnCreate {
      activeModule = this@ShortcutIntentsModule
    }

    OnDestroy {
      if (activeModule === this@ShortcutIntentsModule) {
        activeModule = null
      }
    }

    Function("getPendingRequests") {
      ShortcutRequestStore.getRequests(context).map { request -> request.toMap() }
    }

    Function("acknowledgeRequest") { requestId: String ->
      ShortcutRequestStore.setRequestRemoved(context, requestId)
    }

    Function("getLastRunAt") {
      ShortcutRequestStore.getLastRunAt(context)?.toDouble()
    }
  }

  internal fun setRequestSent(request: ShortcutRequest) {
    sendEvent(SHORTCUT_REQUEST_EVENT, request.toMap())
  }

  companion object {
    @Volatile
    internal var activeModule: ShortcutIntentsModule? = null
  }
}
