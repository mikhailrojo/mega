import ExpoModulesCore
import Foundation

public class ShortcutIntentsModule: Module {
  private static let groupIdentifier = "group.com.firmandsteady.omaauto"
  private static let requestsKey = "shortcutRequests"
  private static let lastRunKey = "shortcutLastRunAt"
  private static let ackKeyPrefix = "shortcutAck."
  private static let requestNotification = Notification.Name("OmaAutoShortcutRequest")

  private var requestObserver: NSObjectProtocol?

  private static var defaults: UserDefaults {
    UserDefaults(suiteName: groupIdentifier) ?? .standard
  }

  public func definition() -> ModuleDefinition {
    Name("ShortcutIntents")

    Events("onShortcutRequest")

    Function("getPendingRequests") { () -> [[String: Any]] in
      ShortcutIntentsModule.defaults.array(forKey: ShortcutIntentsModule.requestsKey) as? [[String: Any]] ?? []
    }

    Function("acknowledgeRequest") { (requestId: String) in
      let defaults = ShortcutIntentsModule.defaults
      let requests = defaults.array(forKey: ShortcutIntentsModule.requestsKey) as? [[String: Any]] ?? []
      let remaining = requests.filter { request in
        (request["id"] as? String) != requestId
      }
      defaults.set(remaining, forKey: ShortcutIntentsModule.requestsKey)
      defaults.set(true, forKey: ShortcutIntentsModule.ackKeyPrefix + requestId)
    }

    Function("getLastRunAt") { () -> Double? in
      ShortcutIntentsModule.defaults.object(forKey: ShortcutIntentsModule.lastRunKey) as? Double
    }

    OnStartObserving {
      self.requestObserver = NotificationCenter.default.addObserver(
        forName: ShortcutIntentsModule.requestNotification,
        object: nil,
        queue: .main
      ) { [weak self] notification in
        self?.sendEvent("onShortcutRequest", notification.userInfo as? [String: Any] ?? [:])
      }
    }

    OnStopObserving {
      if let requestObserver = self.requestObserver {
        NotificationCenter.default.removeObserver(requestObserver)
      }
      self.requestObserver = nil
    }
  }
}
