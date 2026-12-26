package expo.modules.arkaaudioimport

import android.content.Context
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.net.Uri
import java.io.ByteArrayOutputStream
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

private const val AUDIO_MIME_PREFIX = "audio/"
private const val DEQUEUE_TIMEOUT_MICROSECONDS = 10_000L
private const val BYTES_PER_SAMPLE = 2
private const val BITS_PER_SAMPLE = 16
private const val FADE_OUT_SECONDS = 1.5
private const val WAV_HEADER_SIZE = 44
private const val WAV_FORMAT_CHUNK_SIZE = 16
private const val WAV_PCM_FORMAT = 1
private const val WAV_RIFF_SIZE_OFFSET = 36
private const val RIFF_ID = "RIFF"
private const val WAVE_ID = "WAVE"
private const val FORMAT_ID = "fmt "
private const val DATA_ID = "data"

private data class DecodedAudio(val pcm: ByteArray, val sampleRate: Int, val channelCount: Int)

private fun getAudioTrackIndex(extractor: MediaExtractor): Int =
  (0 until extractor.trackCount).firstOrNull { trackIndex ->
    extractor.getTrackFormat(trackIndex).getString(MediaFormat.KEY_MIME)?.startsWith(AUDIO_MIME_PREFIX) == true
  } ?: throw AudioConversionException()

private fun getMaxBytes(sampleRate: Int, channelCount: Int, maxSeconds: Double): Int =
  (maxSeconds * sampleRate).toInt() * channelCount * BYTES_PER_SAMPLE

private fun setInputQueued(extractor: MediaExtractor, decoder: MediaCodec): Boolean {
  val inputIndex = decoder.dequeueInputBuffer(DEQUEUE_TIMEOUT_MICROSECONDS)
  if (inputIndex < 0) {
    return false
  }
  val inputBuffer = decoder.getInputBuffer(inputIndex) ?: throw AudioConversionException()
  val sampleSize = extractor.readSampleData(inputBuffer, 0)
  if (sampleSize < 0) {
    decoder.queueInputBuffer(inputIndex, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
    return true
  }
  decoder.queueInputBuffer(inputIndex, 0, sampleSize, extractor.sampleTime, 0)
  extractor.advance()
  return false
}

private fun getDecodedAudio(context: Context, sourceUri: Uri, maxSeconds: Double): DecodedAudio {
  val extractor = MediaExtractor()
  extractor.setDataSource(context, sourceUri, null)
  val trackIndex = getAudioTrackIndex(extractor)
  extractor.selectTrack(trackIndex)
  val inputFormat = extractor.getTrackFormat(trackIndex)
  val decoder = MediaCodec.createDecoderByType(inputFormat.getString(MediaFormat.KEY_MIME) ?: throw AudioConversionException())
  decoder.configure(inputFormat, null, null, 0)
  decoder.start()
  val pcm = ByteArrayOutputStream()
  val bufferInfo = MediaCodec.BufferInfo()
  var outputFormat = inputFormat
  var isInputDone = false
  var isOutputDone = false
  try {
    while (!isOutputDone) {
      if (!isInputDone) {
        isInputDone = setInputQueued(extractor, decoder)
      }
      val outputIndex = decoder.dequeueOutputBuffer(bufferInfo, DEQUEUE_TIMEOUT_MICROSECONDS)
      if (outputIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
        outputFormat = decoder.outputFormat
      }
      if (outputIndex >= 0) {
        val outputBuffer = decoder.getOutputBuffer(outputIndex) ?: throw AudioConversionException()
        val chunk = ByteArray(bufferInfo.size)
        outputBuffer.position(bufferInfo.offset)
        outputBuffer.get(chunk)
        pcm.write(chunk)
        decoder.releaseOutputBuffer(outputIndex, false)
        val maxBytes = getMaxBytes(
          outputFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE),
          outputFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT),
          maxSeconds,
        )
        isOutputDone = bufferInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0 || pcm.size() >= maxBytes
      }
    }
  } finally {
    decoder.stop()
    decoder.release()
    extractor.release()
  }
  val sampleRate = outputFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE)
  val channelCount = outputFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
  val maxBytes = getMaxBytes(sampleRate, channelCount, maxSeconds)
  return DecodedAudio(pcm.toByteArray().copyOf(minOf(pcm.size(), maxBytes)), sampleRate, channelCount)
}

private fun getFadedPcm(decodedAudio: DecodedAudio): ByteArray {
  val samples = ByteBuffer.wrap(decodedAudio.pcm).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
  val frameCount = samples.limit() / decodedAudio.channelCount
  val fadeFrameCount = minOf(frameCount, (FADE_OUT_SECONDS * decodedAudio.sampleRate).toInt())
  val fadeStartFrame = frameCount - fadeFrameCount
  val fadedSamples = ShortArray(samples.limit()) { sampleIndex ->
    val frameIndex = sampleIndex / decodedAudio.channelCount
    val gain = if (frameIndex < fadeStartFrame) 1.0 else (frameCount - frameIndex).toDouble() / maxOf(1, fadeFrameCount)
    (samples.get(sampleIndex) * gain).toInt().toShort()
  }
  return ByteBuffer.allocate(fadedSamples.size * BYTES_PER_SAMPLE)
    .order(ByteOrder.LITTLE_ENDIAN)
    .apply { asShortBuffer().put(fadedSamples) }
    .array()
}

private fun getWavHeader(dataSize: Int, sampleRate: Int, channelCount: Int): ByteArray =
  ByteBuffer.allocate(WAV_HEADER_SIZE)
    .order(ByteOrder.LITTLE_ENDIAN)
    .put(RIFF_ID.toByteArray())
    .putInt(WAV_RIFF_SIZE_OFFSET + dataSize)
    .put(WAVE_ID.toByteArray())
    .put(FORMAT_ID.toByteArray())
    .putInt(WAV_FORMAT_CHUNK_SIZE)
    .putShort(WAV_PCM_FORMAT.toShort())
    .putShort(channelCount.toShort())
    .putInt(sampleRate)
    .putInt(sampleRate * channelCount * BYTES_PER_SAMPLE)
    .putShort((channelCount * BYTES_PER_SAMPLE).toShort())
    .putShort(BITS_PER_SAMPLE.toShort())
    .put(DATA_ID.toByteArray())
    .putInt(dataSize)
    .array()

fun convertToAlarmSound(context: Context, sourceUri: Uri, destination: File, maxSeconds: Double): Double {
  val decodedAudio = getDecodedAudio(context, sourceUri, maxSeconds)
  val fadedPcm = getFadedPcm(decodedAudio)
  destination.parentFile?.mkdirs()
  destination.outputStream().use { outputStream ->
    outputStream.write(getWavHeader(fadedPcm.size, decodedAudio.sampleRate, decodedAudio.channelCount))
    outputStream.write(fadedPcm)
  }
  return fadedPcm.size.toDouble() / (decodedAudio.sampleRate * decodedAudio.channelCount * BYTES_PER_SAMPLE)
}
