package expo.modules.arkaaudioimport

import android.content.Context
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.net.Uri
import java.io.File
import java.io.RandomAccessFile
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

private data class AudioShape(val sampleRate: Int, val channelCount: Int) {
  val frameSize: Int
    get() = channelCount * BYTES_PER_SAMPLE
}

private fun getAudioTrackIndex(extractor: MediaExtractor): Int =
  (0 until extractor.trackCount).firstOrNull { trackIndex ->
    extractor.getTrackFormat(trackIndex).getString(MediaFormat.KEY_MIME)?.startsWith(AUDIO_MIME_PREFIX) == true
  } ?: throw AudioConversionException()

private fun getAudioShape(format: MediaFormat): AudioShape =
  AudioShape(format.getInteger(MediaFormat.KEY_SAMPLE_RATE), format.getInteger(MediaFormat.KEY_CHANNEL_COUNT))

private fun getMaxBytes(audioShape: AudioShape, maxSeconds: Double?): Long =
  maxSeconds?.let { seconds -> (seconds * audioShape.sampleRate).toLong() * audioShape.frameSize } ?: Long.MAX_VALUE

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

private fun setPcmWritten(context: Context, sourceUri: Uri, output: RandomAccessFile, maxSeconds: Double?): AudioShape {
  val extractor = MediaExtractor()
  extractor.setDataSource(context, sourceUri, null)
  val trackIndex = getAudioTrackIndex(extractor)
  extractor.selectTrack(trackIndex)
  val inputFormat = extractor.getTrackFormat(trackIndex)
  val decoder = MediaCodec.createDecoderByType(inputFormat.getString(MediaFormat.KEY_MIME) ?: throw AudioConversionException())
  decoder.configure(inputFormat, null, null, 0)
  decoder.start()
  val bufferInfo = MediaCodec.BufferInfo()
  var outputFormat = inputFormat
  var writtenBytes = 0L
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
        val maxBytes = getMaxBytes(getAudioShape(outputFormat), maxSeconds)
        val outputBuffer = decoder.getOutputBuffer(outputIndex) ?: throw AudioConversionException()
        val chunk = ByteArray(minOf(bufferInfo.size.toLong(), maxBytes - writtenBytes).toInt())
        outputBuffer.position(bufferInfo.offset)
        outputBuffer.get(chunk)
        output.write(chunk)
        writtenBytes += chunk.size
        decoder.releaseOutputBuffer(outputIndex, false)
        isOutputDone = bufferInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0 || writtenBytes >= maxBytes
      }
    }
  } finally {
    decoder.stop()
    decoder.release()
    extractor.release()
  }
  return getAudioShape(outputFormat)
}

private fun setFadeOut(output: RandomAccessFile, dataSize: Long, audioShape: AudioShape) {
  val fadeFrameCount = minOf(dataSize / audioShape.frameSize, (FADE_OUT_SECONDS * audioShape.sampleRate).toLong()).toInt()
  val fadeStart = WAV_HEADER_SIZE + dataSize - fadeFrameCount.toLong() * audioShape.frameSize
  val tail = ByteArray(fadeFrameCount * audioShape.frameSize)
  output.seek(fadeStart)
  output.readFully(tail)
  val samples = ByteBuffer.wrap(tail).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
  val fadedSamples = ShortArray(samples.limit()) { sampleIndex ->
    val frameIndex = sampleIndex / audioShape.channelCount
    val gain = (fadeFrameCount - frameIndex).toDouble() / maxOf(1, fadeFrameCount)
    (samples.get(sampleIndex) * gain).toInt().toShort()
  }
  output.seek(fadeStart)
  output.write(
    ByteBuffer.allocate(tail.size)
      .order(ByteOrder.LITTLE_ENDIAN)
      .apply { asShortBuffer().put(fadedSamples) }
      .array(),
  )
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

fun convertToAlarmSound(context: Context, sourceUri: Uri, destination: File, maxSeconds: Double?): Double {
  destination.parentFile?.mkdirs()
  return RandomAccessFile(destination, "rw").use { output ->
    output.setLength(0)
    output.write(ByteArray(WAV_HEADER_SIZE))
    val audioShape = setPcmWritten(context, sourceUri, output, maxSeconds)
    val dataSize = output.length() - WAV_HEADER_SIZE
    setFadeOut(output, dataSize, audioShape)
    output.seek(0)
    output.write(getWavHeader(dataSize.toInt(), audioShape.sampleRate, audioShape.channelCount))
    dataSize.toDouble() / (audioShape.sampleRate * audioShape.frameSize)
  }
}
