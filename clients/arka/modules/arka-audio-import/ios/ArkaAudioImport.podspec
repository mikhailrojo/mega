Pod::Spec.new do |s|
  s.name           = 'ArkaAudioImport'
  s.version        = '0.1.0'
  s.summary        = 'Converts an audio file into an alarm sound'
  s.author         = 'Ärka'
  s.homepage       = 'https://github.com/mikhailrojo/mega'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files   = '**/*.swift'
  s.swift_version  = '5.9'
end
