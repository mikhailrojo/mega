import ExpoModulesCore
import MapKit

public class DrivingRouteModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DrivingRoute")

    AsyncFunction("getDrivingRoute") { (fromLatitude: Double, fromLongitude: Double, toLatitude: Double, toLongitude: Double, promise: Promise) in
      let request = MKDirections.Request()
      request.source = MKMapItem(placemark: MKPlacemark(coordinate: CLLocationCoordinate2D(latitude: fromLatitude, longitude: fromLongitude)))
      request.destination = MKMapItem(placemark: MKPlacemark(coordinate: CLLocationCoordinate2D(latitude: toLatitude, longitude: toLongitude)))
      request.transportType = .automobile
      MKDirections(request: request).calculate { response, error in
        guard let route = response?.routes.first, error == nil else {
          promise.resolve(nil)
          return
        }
        let polyline = route.polyline
        var coordinates = [CLLocationCoordinate2D](repeating: kCLLocationCoordinate2DInvalid, count: polyline.pointCount)
        polyline.getCoordinates(&coordinates, range: NSRange(location: 0, length: polyline.pointCount))
        let points = coordinates.map { ["latitude": $0.latitude, "longitude": $0.longitude] }
        promise.resolve(["distanceMeters": route.distance, "points": points])
      }
    }
  }
}
