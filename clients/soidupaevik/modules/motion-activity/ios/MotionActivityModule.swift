import ExpoModulesCore
import CoreMotion

private let millisecondsPerSecond = 1000.0
private let authorizationProbeSeconds = 60.0

private func getAuthorizationText() -> String {
  guard CMMotionActivityManager.isActivityAvailable() else {
    return "unavailable"
  }
  switch CMMotionActivityManager.authorizationStatus() {
  case .authorized:
    return "authorized"
  case .denied:
    return "denied"
  case .restricted:
    return "restricted"
  default:
    return "notDetermined"
  }
}

private func getActivityRecord(_ activity: CMMotionActivity) -> [String: Any] {
  return [
    "startedAt": activity.startDate.timeIntervalSince1970 * millisecondsPerSecond,
    "automotive": activity.automotive,
    "cycling": activity.cycling,
    "walking": activity.walking,
    "running": activity.running,
    "stationary": activity.stationary,
    "unknown": activity.unknown,
    "confidence": activity.confidence.rawValue
  ]
}

public class MotionActivityModule: Module {
  private let manager = CMMotionActivityManager()

  public func definition() -> ModuleDefinition {
    Name("MotionActivity")

    Function("getAuthorizationStatus") { () -> String in
      return getAuthorizationText()
    }

    AsyncFunction("requestAuthorization") { (promise: Promise) in
      guard CMMotionActivityManager.isActivityAvailable() else {
        promise.resolve("unavailable")
        return
      }
      let now = Date()
      self.manager.queryActivityStarting(from: now.addingTimeInterval(-authorizationProbeSeconds), to: now, to: OperationQueue.main) { _, _ in
        promise.resolve(getAuthorizationText())
      }
    }

    AsyncFunction("getActivities") { (fromMilliseconds: Double, toMilliseconds: Double, promise: Promise) in
      guard CMMotionActivityManager.isActivityAvailable(), CMMotionActivityManager.authorizationStatus() == .authorized else {
        promise.resolve([])
        return
      }
      let from = Date(timeIntervalSince1970: fromMilliseconds / millisecondsPerSecond)
      let to = Date(timeIntervalSince1970: toMilliseconds / millisecondsPerSecond)
      self.manager.queryActivityStarting(from: from, to: to, to: OperationQueue.main) { activities, error in
        guard let activities = activities, error == nil else {
          promise.resolve([])
          return
        }
        promise.resolve(activities.map(getActivityRecord))
      }
    }
  }
}
