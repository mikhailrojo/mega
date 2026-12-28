import ExpoModulesCore

private let provisionResource = "embedded"
private let provisionExtension = "mobileprovision"
private let apsEnvironmentKey = "<key>aps-environment</key>"
private let developmentValue = "<string>development</string>"
private let sandbox = "sandbox"
private let production = "production"

private func getApsEnvironment() -> String {
  guard let path = Bundle.main.path(forResource: provisionResource, ofType: provisionExtension),
        let data = FileManager.default.contents(atPath: path),
        let text = String(data: data, encoding: .isoLatin1),
        let keyRange = text.range(of: apsEnvironmentKey) else {
    return production
  }
  let rest = text[keyRange.upperBound...].trimmingCharacters(in: .whitespacesAndNewlines)
  return rest.hasPrefix(developmentValue) ? sandbox : production
}

public class AppEnvironmentModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AppEnvironment")

    Function("getApsEnvironment") { () -> String in
      return getApsEnvironment()
    }
  }
}
