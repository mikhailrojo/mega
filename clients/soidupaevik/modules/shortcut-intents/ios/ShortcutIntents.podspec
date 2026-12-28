Pod::Spec.new do |s|
  s.name           = 'ShortcutIntents'
  s.version        = '1.0.0'
  s.summary        = 'Bridge for Shortcuts trip actions'
  s.description    = 'Delivers Start trip and End trip requests from App Intents to JavaScript'
  s.author         = 'Firm and steady'
  s.homepage       = 'https://omaauto.netlify.app'
  s.license        = 'MIT'
  s.platforms      = { :ios => '17.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
