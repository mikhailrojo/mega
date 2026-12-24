import AVFoundation
import ExpoModulesCore

final class AudioConversionException: Exception {
  override var reason: String {
    "Could not convert the audio file"
  }
}

private let chunkFrameCount: AVAudioFrameCount = 8192
private let fadeOutSeconds = 1.5
private let outputBitDepth = 16

public class ArkaAudioImportModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ArkaAudioImport")

    AsyncFunction("convertToAlarmSound") { (sourceUri: String, destinationUri: String, maxSeconds: Double) -> Double in
      guard let sourceUrl = URL(string: sourceUri), let destinationUrl = URL(string: destinationUri) else {
        throw AudioConversionException()
      }
      let accessed = sourceUrl.startAccessingSecurityScopedResource()
      defer {
        if accessed {
          sourceUrl.stopAccessingSecurityScopedResource()
        }
      }
      let sourceFile = try AVAudioFile(forReading: sourceUrl)
      let format = sourceFile.processingFormat
      let totalFrames = min(sourceFile.length, AVAudioFramePosition(maxSeconds * format.sampleRate))
      let fadeStartFrame = max(0, totalFrames - AVAudioFramePosition(fadeOutSeconds * format.sampleRate))
      let settings: [String: Any] = [
        AVFormatIDKey: kAudioFormatLinearPCM,
        AVSampleRateKey: format.sampleRate,
        AVNumberOfChannelsKey: format.channelCount,
        AVLinearPCMBitDepthKey: outputBitDepth,
        AVLinearPCMIsFloatKey: false,
        AVLinearPCMIsBigEndianKey: false,
      ]
      try FileManager.default.createDirectory(
        at: destinationUrl.deletingLastPathComponent(),
        withIntermediateDirectories: true
      )
      try? FileManager.default.removeItem(at: destinationUrl)
      let destinationFile = try AVAudioFile(
        forWriting: destinationUrl,
        settings: settings,
        commonFormat: format.commonFormat,
        interleaved: format.isInterleaved
      )
      while sourceFile.framePosition < totalFrames {
        let framesToRead = min(chunkFrameCount, AVAudioFrameCount(totalFrames - sourceFile.framePosition))
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: framesToRead) else {
          throw AudioConversionException()
        }
        let chunkStartFrame = sourceFile.framePosition
        try sourceFile.read(into: buffer, frameCount: framesToRead)
        if let channelData = buffer.floatChannelData {
          for frameIndex in 0..<Int(buffer.frameLength) {
            let absoluteFrame = chunkStartFrame + AVAudioFramePosition(frameIndex)
            if absoluteFrame >= fadeStartFrame {
              let gain = Float(totalFrames - absoluteFrame) / Float(max(1, totalFrames - fadeStartFrame))
              for channelIndex in 0..<Int(format.channelCount) {
                channelData[channelIndex][frameIndex] *= gain
              }
            }
          }
        }
        try destinationFile.write(from: buffer)
      }
      return Double(totalFrames) / format.sampleRate
    }
  }
}
