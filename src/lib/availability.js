export function nextDateKey(value) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dateTimeKey(date, time = '00:00') {
  return `${date}T${time.slice(0, 5)}`
}

// Same rule as the admin fleet calendar: a car counts as taken on a day only when rentals cover the whole day,
// midnight to midnight. A car picked up or returned part way through the day is free for the rest of it.
// `ranges` = one car's occupied intervals [{ start_at, end_at }].
export function isFullyTaken(ranges, date) {
  const dayStart = dateTimeKey(date)
  const dayEnd = dateTimeKey(nextDateKey(date))
  const touching = ranges
    .filter((range) => range.start_at.slice(0, 16) < dayEnd && range.end_at.slice(0, 16) > dayStart)
    .sort((a, b) => a.start_at.localeCompare(b.start_at))
  let cursor = dayStart
  for (const range of touching) {
    const start = range.start_at.slice(0, 16)
    const end = range.end_at.slice(0, 16)
    if (start <= cursor && end > cursor) cursor = end
    if (cursor >= dayEnd) return true
  }
  return cursor >= dayEnd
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
