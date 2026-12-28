import AVFoundation
import ExpoModulesCore

public class CarConnectionModule: Module {
  private var routeObserver: NSObjectProtocol?
  private var wasCarConnected = false

  public func definition() -> ModuleDefinition {
    Name("CarConnection")

    Events("onCarConnectionChange")

    Function("getIsCarConnected") { () -> Bool in
      CarConnectionModule.getIsCarConnected()
    }

    OnStartObserving {
      CarConnectionModule.setAmbientSessionActive()
      self.wasCarConnected = CarConnectionModule.getIsCarConnected()
      self.routeObserver = NotificationCenter.default.addObserver(
        forName: AVAudioSession.routeChangeNotification,
        object: nil,
        queue: .main
      ) { [weak self] _ in
        self?.handleRouteChange()
      }
    }

    OnStopObserving {
      if let routeObserver = self.routeObserver {
        NotificationCenter.default.removeObserver(routeObserver)
      }
      self.routeObserver = nil
    }
  }

  private func handleRouteChange() {
    let isCarConnected = CarConnectionModule.getIsCarConnected()
    if isCarConnected == wasCarConnected {
      return
    }
    wasCarConnected = isCarConnected
    sendEvent("onCarConnectionChange", ["isConnected": isCarConnected])
  }

  private static func setAmbientSessionActive() {
    let session = AVAudioSession.sharedInstance()
    try? session.setCategory(.ambient, options: [.mixWithOthers])
    try? session.setActive(true)
  }

  private static func getIsCarConnected() -> Bool {
    AVAudioSession.sharedInstance().currentRoute.outputs.contains { output in
      output.portType == .carAudio
    }
  }
}
