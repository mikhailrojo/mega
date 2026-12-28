Pod::Spec.new do |s|
  s.name           = 'DrivingRoute'
  s.version        = '1.0.0'
  s.summary        = 'Driving route between two points'
  s.description    = 'Asks MapKit for the driving distance and route line between two coordinates'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'MapKit'
  s.source_files = '**/*.swift'
end
