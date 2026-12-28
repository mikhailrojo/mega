import ActivityKit
import ExpoModulesCore

struct LiveActivityAttributes: ActivityAttributes {
  var url: String?

  public struct ContentState: Codable, Hashable {
    var name: String
    var props: String?
  }
}

enum StoppedActivityProps {
  static let storageKey = "trip-activity-stopped-props"
  static let waitSeconds = 2.0

  static func setStored(_ props: String?) {
    UserDefaults.standard.set(props, forKey: storageKey)
  }

  static func getStored() -> String? {
    UserDefaults.standard.string(forKey: storageKey)
  }
}

public class TripActivityGuardModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TripActivityGuard")

    Function("setStoppedProps") { (props: String?) in
      StoppedActivityProps.setStored(props)
    }
  }
}

public class TripActivityGuardSubscriber: ExpoAppDelegateSubscriber {
  public func applicationWillTerminate(_ application: UIApplication) {
    guard let props = StoppedActivityProps.getStored() else {
      return
    }
    let activities = Activity<LiveActivityAttributes>.activities
    guard !activities.isEmpty else {
      return
    }
    let semaphore = DispatchSemaphore(value: 0)
    Task.detached {
      for activity in activities {
        let state = LiveActivityAttributes.ContentState(name: activity.content.state.name, props: props)
        await activity.update(ActivityContent(state: state, staleDate: nil))
      }
      semaphore.signal()
    }
    _ = semaphore.wait(timeout: .now() + StoppedActivityProps.waitSeconds)
  }
}
