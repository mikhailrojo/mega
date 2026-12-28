Pod::Spec.new do |s|
  s.name           = 'AppEnvironment'
  s.version        = '1.0.0'
  s.summary        = 'Push environment of the installed build'
  s.description    = 'Tells whether the build talks to the APNs sandbox or production'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
