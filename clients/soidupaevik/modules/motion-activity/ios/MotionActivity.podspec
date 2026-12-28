Pod::Spec.new do |s|
  s.name           = 'MotionActivity'
  s.version        = '1.0.0'
  s.summary        = 'Motion activity history'
  s.description    = 'Reads Core Motion activity (car, bicycle, walking) for a time range'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'CoreMotion'
  s.source_files = '**/*.swift'
end
