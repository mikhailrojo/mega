import AppIntents
import SwiftUI
import WidgetKit

@available(iOS 18.0, *)
struct StartTripControlIntent: AppIntent {
  static let title = LocalizedStringResource("Start trip", table: "Controls")
  static let isDiscoverable = false

  func perform() async throws -> some IntentResult & OpensIntent {
    .result(opensIntent: OpenURLIntent(URL(string: "omaauto://start-trip")!))
  }
}

@available(iOS 18.0, *)
struct StartTripControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "com.firmandsteady.omaauto.start-trip") {
      ControlWidgetButton(action: StartTripControlIntent()) {
        Label {
          Text(LocalizedStringResource("Start trip", table: "Controls"))
        } icon: {
          Image(systemName: "car.fill")
        }
      }
    }
    .displayName(LocalizedStringResource("Start trip", table: "Controls"))
    .description(LocalizedStringResource("Starts a trip in Oma Auto.", table: "Controls"))
  }
}

