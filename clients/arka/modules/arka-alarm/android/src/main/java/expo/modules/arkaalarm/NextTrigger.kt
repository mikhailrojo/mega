package expo.modules.arkaalarm

import java.util.Calendar
import java.util.TimeZone

private const val DAYS_PER_WEEK = 7

private val CALENDAR_WEEKDAYS = mapOf(
  "sunday" to Calendar.SUNDAY,
  "monday" to Calendar.MONDAY,
  "tuesday" to Calendar.TUESDAY,
  "wednesday" to Calendar.WEDNESDAY,
  "thursday" to Calendar.THURSDAY,
  "friday" to Calendar.FRIDAY,
  "saturday" to Calendar.SATURDAY,
)

private fun getCandidate(hour: Int, minute: Int, dayOffset: Int, nowMillis: Long, timeZone: TimeZone): Calendar =
  Calendar.getInstance(timeZone).apply {
    timeInMillis = nowMillis
    add(Calendar.DAY_OF_MONTH, dayOffset)
    set(Calendar.HOUR_OF_DAY, hour)
    set(Calendar.MINUTE, minute)
    set(Calendar.SECOND, 0)
    set(Calendar.MILLISECOND, 0)
  }

fun getNextTriggerAtMillis(
  hour: Int,
  minute: Int,
  weekdays: List<String>,
  nowMillis: Long,
  timeZone: TimeZone = TimeZone.getDefault(),
): Long {
  val allowedDays = weekdays.mapNotNull { weekday -> CALENDAR_WEEKDAYS[weekday] }.toSet()
  return (0..DAYS_PER_WEEK)
    .map { dayOffset -> getCandidate(hour, minute, dayOffset, nowMillis, timeZone) }
    .first { candidate ->
      candidate.timeInMillis > nowMillis &&
        (allowedDays.isEmpty() || allowedDays.contains(candidate.get(Calendar.DAY_OF_WEEK)))
    }
    .timeInMillis
}
