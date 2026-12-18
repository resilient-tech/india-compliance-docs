// One date format for the whole site, "18 Dec 2026", the same in every reader's browser.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// A plain date such as 2026-12-18 is midnight UTC, so UTC keeps its day; a moment such as a commit time takes India's day.
export function formatDate(value, { year = true, timeZone = 'UTC' } = {}) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date(value))
    const part = (type) => Number(parts.find((p) => p.type === type).value)
    const day = `${part('day')} ${MONTHS[part('month') - 1]}`
    return year ? `${day} ${part('year')}` : day
}
