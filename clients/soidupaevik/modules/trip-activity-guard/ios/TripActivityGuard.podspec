Pod::Spec.new do |s|
  s.name           = 'TripActivityGuard'
  s.version        = '1.0.0'
  s.summary        = 'Marks the trip Live Activity as stopped'
  s.description    = 'Updates the trip Live Activity when the app is terminated during a trip'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
