export type Day = { day: number; month: number; year: number }

const DAY_MS = 86_400_000

// The date in India, so a reader abroad or near midnight sees the right return.
export function indiaToday(now = new Date()): Day {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'numeric', year: 'numeric' })
      .formatToParts(now)
      .map((p) => [p.type, Number(p.value)]),
  )
  return { day: parts.day, month: parts.month, year: parts.year }
}

export const monthName = (year: number, month: number, style: 'long' | 'short' = 'long') =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-GB', { month: style, timeZone: 'UTC' })

const stamp = (d: Day) => Date.UTC(d.year, d.month - 1, d.day)

export function relative(days: number) {
  return days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`
}

// The financial year that ended last March, which the annual return covers.
export function lastFinancialYear({ month, year }: Day) {
  const start = month >= 4 ? year - 1 : year - 2
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`
}

// Law: GSTR-1 by the 11th and GSTR-3B by the 20th of the next month (monthly filers); GSTR-9 by 31 December.
export function nextDue(today: Day) {
  const { month, year } = today
  const last = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 }
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 }
  const dues = [
    { stop: 'gstr1', year, month, day: 11, period: monthName(last.year, last.month) },
    { stop: 'gstr3b', year, month, day: 20, period: monthName(last.year, last.month) },
    ...(month === 12 ? [{ stop: 'gstr9', year, month, day: 31, period: lastFinancialYear(today) }] : []),
    { stop: 'gstr1', ...next, day: 11, period: monthName(year, month) },
  ]
  const due = dues.find((d) => stamp(d) >= stamp(today))!
  const days = Math.round((stamp(due) - stamp(today)) / DAY_MS)
  return {
    stop: due.stop,
    // Set only when the due date falls in this month, the month the rail shows.
    railDay: due.month === month ? due.day : 0,
    days,
    text: `Due ${relative(days)}, ${due.day} ${monthName(due.year, due.month)}, for ${due.period}`,
  }
}

// Law: GSTR-1 is due by the 11th and GSTR-2B comes out on the 14th (CGST Rule 60(7)), so until then the example screens show the month before.
// GSTR-3B turns to last month on the 12th, when its due date becomes the next one, so it matches the due tag.
export function shownMonths({ day, month, year }: Day) {
  const back = (n: number) => {
    const d = new Date(Date.UTC(year, month - 1 - n, 1))
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 }
  }
  return { filed: back(day > 11 ? 1 : 2), matched: back(day >= 14 ? 1 : 2), matchedLast: day >= 14, checked: back(day >= 12 ? 1 : 2) }
}

// Today one day from a date on the rail would crowd it, so the date carries today as a note instead.
export function todayOnRail(today: Day, keyDays: number[], plainDays: number[]) {
  const due = nextDue(today)
  const key = keyDays.find((d) => Math.abs(d - today.day) <= 1)
  if (key) {
    const diff = key - today.day
    const word = diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : 'yesterday'
    const isDue = key === due.railDay
    return { key, note: isDue ? `Due ${word}` : word[0].toUpperCase() + word.slice(1), hidePlain: [] as number[] }
  }
  // A plain 1 or 31 is only a scale mark, so today takes its place.
  return { key: 0, note: '', hidePlain: plainDays.filter((d) => Math.abs(d - today.day) <= 1) }
}
