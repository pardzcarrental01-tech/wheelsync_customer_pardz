export function nextDateKey(value) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dateTimeKey(date, time = '00:00') {
  return `${date}T${time.slice(0, 5)}`
}

// True when any part of the day is taken by the booking, so the date cannot be chosen.
export function occupiesDay(range, date) {
  return range.start_at.slice(0, 16) < dateTimeKey(nextDateKey(date))
    && range.end_at.slice(0, 16) > dateTimeKey(date)
}

export function overlapsDay(range, date) {
  // Blocked while the rental still runs into the next day (not yet cleaned and released).
  // Once released, the range ends on the day itself, so the day is open from the release time.
  return range.start_at.slice(0, 16) < dateTimeKey(nextDateKey(date))
    && range.end_at.slice(0, 16) >= dateTimeKey(nextDateKey(date))
}

export function intervalsOverlap(firstStart, firstEnd, secondStart, secondEnd) {
  return firstStart < secondEnd && secondStart < firstEnd
}
