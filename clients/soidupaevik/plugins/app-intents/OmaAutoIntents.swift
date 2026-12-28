import AppIntents
import CoreLocation
import Foundation

enum OmaAutoShortcutStore {
  static let groupIdentifier = "group.com.firmandsteady.omaauto"
  static let requestsKey = "shortcutRequests"
  static let lastRunKey = "shortcutLastRunAt"
  static let ackKeyPrefix = "shortcutAck."
  static let requestNotification = Notification.Name("OmaAutoShortcutRequest")
  static let maxStoredRequests = 20
  static let ackTimeoutSeconds: TimeInterval = 8
  static let ackPollNanoseconds: UInt64 = 200_000_000

  static var defaults: UserDefaults {
    UserDefaults(suiteName: groupIdentifier) ?? .standard
  }

  static func record(action: String) -> String {
    let requestId = UUID().uuidString
    let requestedAt = Date().timeIntervalSince1970 * 1000
    let request: [String: Any] = ["id": requestId, "action": action, "requestedAt": requestedAt]
    let requests = defaults.array(forKey: requestsKey) as? [[String: Any]] ?? []
    defaults.set(Array((requests + [request]).suffix(maxStoredRequests)), forKey: requestsKey)
    defaults.set(requestedAt, forKey: lastRunKey)
    NotificationCenter.default.post(name: requestNotification, object: nil, userInfo: request)
    return requestId
  }

  static func waitForAcknowledgement(requestId: String) async {
    let ackKey = ackKeyPrefix + requestId
    let deadline = Date().addingTimeInterval(ackTimeoutSeconds)
    while Date() < deadline {
      if defaults.bool(forKey: ackKey) {
        defaults.removeObject(forKey: ackKey)
        return
      }
      try? await Task.sleep(nanoseconds: ackPollNanoseconds)
    }
  }

  static var hasAlwaysLocation: Bool {
    CLLocationManager().authorizationStatus == .authorizedAlways
  }
}

struct StartTripIntent: AppIntent, ForegroundContinuableIntent {
  static var title: LocalizedStringResource = "Start trip in Oma Auto"
  static var description = IntentDescription("Starts recording a trip with the last odometer reading.")
  static var openAppWhenRun = false

  @MainActor
  func perform() async throws -> some IntentResult {
    let requestId = OmaAutoShortcutStore.record(action: "start")
    if !OmaAutoShortcutStore.hasAlwaysLocation {
      try await requestToContinueInForeground()
      return .result()
    }
    await OmaAutoShortcutStore.waitForAcknowledgement(requestId: requestId)
    return .result()
  }
}

struct EndTripIntent: AppIntent {
  static var title: LocalizedStringResource = "End trip in Oma Auto"
  static var description = IntentDescription("Finishes the current trip and saves it to the log.")
  static var openAppWhenRun = false

  @MainActor
  func perform() async throws -> some IntentResult {
    let requestId = OmaAutoShortcutStore.record(action: "end")
    await OmaAutoShortcutStore.waitForAcknowledgement(requestId: requestId)
    return .result()
  }
}

struct OmaAutoShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: StartTripIntent(),
      phrases: ["Start a trip in \(.applicationName)", "Start trip with \(.applicationName)"],
      shortTitle: "Start trip",
      systemImageName: "car.fill"
    )
    AppShortcut(
      intent: EndTripIntent(),
      phrases: ["End the trip in \(.applicationName)", "Finish trip with \(.applicationName)"],
      shortTitle: "End trip",
      systemImageName: "flag.checkered"
    )
  }
}
