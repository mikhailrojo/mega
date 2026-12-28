Pod::Spec.new do |s|
  s.name           = 'CarConnection'
  s.version        = '1.0.0'
  s.summary        = 'Detects CarPlay audio route'
  s.description    = 'Reports whether the current audio route goes to CarPlay'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
