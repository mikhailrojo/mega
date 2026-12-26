package expo.modules.arkaalarm

import android.app.Activity
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.text.format.DateFormat
import android.util.TypedValue
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import java.util.Date

private const val BACKGROUND_COLOR = "#0B0F2E"
private const val INK_COLOR = "#FFF8EC"
private const val WARM_COLOR = "#FFD27A"
private const val TIME_TEXT_SIZE = 72f
private const val TITLE_TEXT_SIZE = 22f
private const val BUTTON_TEXT_SIZE = 20f
private const val CONTENT_PADDING = 48
private const val BUTTON_TOP_MARGIN = 64
private const val BUTTON_HEIGHT = 64
private const val BUTTON_CORNER_RADIUS = 32
private const val TIME_FORMAT = "HH:mm"

class AlarmRingActivity : Activity() {
  private val ringFinishedReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
      finish()
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setShownOverLockScreen()
    setContentView(getContentView())
    ContextCompat.registerReceiver(
      this,
      ringFinishedReceiver,
      IntentFilter(ACTION_RING_FINISHED),
      ContextCompat.RECEIVER_NOT_EXPORTED,
    )
  }

  override fun onDestroy() {
    unregisterReceiver(ringFinishedReceiver)
    super.onDestroy()
  }

  private fun setShownOverLockScreen() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
      return
    }
    @Suppress("DEPRECATION")
    window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
  }

  private fun getPixels(densityIndependentPixels: Int): Int =
    TypedValue.applyDimension(
      TypedValue.COMPLEX_UNIT_DIP,
      densityIndependentPixels.toFloat(),
      resources.displayMetrics,
    ).toInt()

  private fun getTextView(text: String, textSize: Float): TextView =
    TextView(this).apply {
      this.text = text
      this.textSize = textSize
      setTextColor(Color.parseColor(INK_COLOR))
      gravity = Gravity.CENTER
    }

  private fun getStopButton(): Button =
    Button(this).apply {
      text = intent.getStringExtra(EXTRA_STOP_LABEL).orEmpty()
      textSize = BUTTON_TEXT_SIZE
      setTextColor(Color.parseColor(BACKGROUND_COLOR))
      background = GradientDrawable().apply {
        setColor(Color.parseColor(WARM_COLOR))
        cornerRadius = getPixels(BUTTON_CORNER_RADIUS).toFloat()
      }
      layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, getPixels(BUTTON_HEIGHT)).apply {
        topMargin = getPixels(BUTTON_TOP_MARGIN)
      }
      setOnClickListener {
        AlarmRingService.setRingStopRequested(this@AlarmRingActivity)
        finish()
      }
    }

  private fun getContentView(): LinearLayout =
    LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setBackgroundColor(Color.parseColor(BACKGROUND_COLOR))
      setPadding(getPixels(CONTENT_PADDING), 0, getPixels(CONTENT_PADDING), 0)
      addView(getTextView(DateFormat.format(TIME_FORMAT, Date()).toString(), TIME_TEXT_SIZE))
      addView(getTextView(intent.getStringExtra(EXTRA_TITLE).orEmpty(), TITLE_TEXT_SIZE))
      addView(getStopButton())
    }

  companion object {
    fun getIntent(context: Context, title: String, stopLabel: String): Intent =
      Intent(context, AlarmRingActivity::class.java)
        .putExtra(EXTRA_TITLE, title)
        .putExtra(EXTRA_STOP_LABEL, stopLabel)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION)
  }
}
