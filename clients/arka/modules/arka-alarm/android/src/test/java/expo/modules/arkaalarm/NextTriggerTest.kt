package expo.modules.arkaalarm

import org.junit.Assert.assertEquals
import org.junit.Test
import java.util.Calendar
import java.util.TimeZone

private val TALLINN = TimeZone.getTimeZone("Europe/Tallinn")

private fun getMillis(year: Int, month: Int, day: Int, hour: Int, minute: Int): Long =
  Calendar.getInstance(TALLINN).apply {
    clear()
    set(year, month, day, hour, minute, 0)
  }.timeInMillis

class NextTriggerTest {
  @Test
  fun firesTodayWhenTimeIsAhead() {
    val nowMillis = getMillis(2026, Calendar.DECEMBER, 25, 6, 10)
    assertEquals(
      getMillis(2026, Calendar.DECEMBER, 25, 7, 30),
      getNextTriggerAtMillis(7, 30, emptyList(), nowMillis, TALLINN),
    )
  }

  @Test
  fun firesTomorrowWhenTimeHasPassedOrIsNow() {
    val nowMillis = getMillis(2026, Calendar.DECEMBER, 25, 7, 30)
    assertEquals(
      getMillis(2026, Calendar.DECEMBER, 26, 7, 30),
      getNextTriggerAtMillis(7, 30, emptyList(), nowMillis, TALLINN),
    )
  }

  @Test
  fun firesOnNextSelectedWeekday() {
    val fridayMillis = getMillis(2026, Calendar.DECEMBER, 25, 8, 0)
    assertEquals(
      getMillis(2026, Calendar.DECEMBER, 28, 7, 0),
      getNextTriggerAtMillis(7, 0, listOf("monday", "wednesday"), fridayMillis, TALLINN),
    )
  }

  @Test
  fun firesNextWeekWhenOnlyTodayIsSelectedAndTimePassed() {
    val fridayMillis = getMillis(2026, Calendar.DECEMBER, 25, 8, 0)
    assertEquals(
      getMillis(2027, Calendar.JANUARY, 1, 7, 0),
      getNextTriggerAtMillis(7, 0, listOf("friday"), fridayMillis, TALLINN),
    )
  }

  @Test
  fun keepsWallClockTimeAcrossDaylightSavingChange() {
    val beforeSpringForwardMillis = getMillis(2026, Calendar.MARCH, 28, 8, 0)
    assertEquals(
      getMillis(2026, Calendar.MARCH, 29, 7, 0),
      getNextTriggerAtMillis(7, 0, emptyList(), beforeSpringForwardMillis, TALLINN),
    )
  }
}
