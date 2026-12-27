package expo.modules.arkaaudioimport

import android.content.Context
import android.net.Uri
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

class AudioConversionException : CodedException("Could not convert the audio file")

class ArkaAudioImportModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.AppContextLost()

  override fun definition() = ModuleDefinition {
    Name("ArkaAudioImport")

    AsyncFunction("convertToAlarmSound") { sourceUri: String, destinationUri: String, maxSeconds: Double? ->
      val destinationPath = Uri.parse(destinationUri).path ?: throw AudioConversionException()
      val destination = File(destinationPath)
      try {
        convertToAlarmSound(context, Uri.parse(sourceUri), destination, maxSeconds)
      } catch (exception: Exception) {
        destination.delete()
        throw AudioConversionException()
      }
    }
  }
}
