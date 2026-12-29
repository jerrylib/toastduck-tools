import { COUNTRIES, getCountry } from './countries.js'

// 内置数据和 Nager.Date 支持范围内的国家/地区。
const supported = new Set((
  'CN JP US GB FR DE AE TH BD AD AL AM AR AT AU AX BA BB BE BG BJ BO BR BS BW BY BZ CA CH CL CO CR CU CY CZ ' +
  'DK DO EC EE EG ES FI FO GA GD GE GG GI GL GM GR GT GU GY HK HN HR HT HU ID IE IM IS IT JE JM KE ' +
  'KR KZ LI LS LT LU LV MA MC MD ME MG MK MN MS MT MX MZ NA NE NG NI NL NO NZ PA PE PG PL PR PT PY ' +
  'RO RS RU SE SI SJ SK SM SR SV TN TR TW UA UY VA VE VN ZA ZW'
).split(' '))
export const holidayCountries = COUNTRIES.filter(c => supported.has(c.iso))
export const defaultCodes = ['CN', 'JP', 'US', 'GB']

export function parseCodes(raw) {
  try {
    const codes = JSON.parse(raw)
    if (Array.isArray(codes)) {
      return [...new Set(codes.filter(iso => supported.has(iso) && getCountry(iso)))]
    }
  } catch {
    // 损坏的 JSON 按首次访问处理。
  }
  return defaultCodes
}

const minute = 60000
const day = 1440 * minute
const beijingOffset = 480 * minute
const dateFormats = new Map()

function localDate(iso, timestamp) {
  if (!dateFormats.has(iso)) {
    dateFormats.set(iso, new Intl.DateTimeFormat('sv-SE', {
      timeZone: getCountry(iso).tz, year: 'numeric', month: '2-digit', day: '2-digit',
    }))
  }
  return dateFormats.get(iso).format(timestamp)
}

export function beijingToday() {
  return localDate('CN', Date.now())
}

// 查找当地日期的第一个有效分钟，兼容午夜跳时及非整点时区。
function startOfDate(iso, date) {
  const utc = Date.parse(date) / minute
  let left = utc - 1440
  let right = utc + 1440
  while (left < right) {
    const mid = Math.floor((left + right) / 2)
    if (localDate(iso, mid * minute) < date) left = mid + 1
    else right = mid
  }
  return left * minute
}

export function isoDate(ms) {
  return new Date(ms).toISOString().slice(0, 10)
}

export function monthCells(month) {
  const [year, number] = month.split('-').map(Number)
  const offset = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate()
  return Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, index) => {
    const n = index - offset + 1
    return n < 1 || n > count ? null : month + '-' + String(n).padStart(2, '0')
  })
}

export function beijingSegments(iso, date) {
  const next = isoDate(Date.parse(date) + day)
  // 月历只开放 2000 年以后，北京全年为 UTC+8。
  let start = startOfDate(iso, date) + beijingOffset
  const end = startOfDate(iso, next) + beijingOffset
  const segments = []
  const time = ms => new Date(ms).toISOString().slice(11, 16)
  while (start < end) {
    const midnight = (Math.floor(start / day) + 1) * day
    segments.push({
      date: isoDate(start),
      start: time(start),
      end: end >= midnight ? '24:00' : time(end),
    })
    start = midnight
  }
  return segments
}

export function yearsForMonth(iso, month) {
  const [year, number] = month.split('-').map(Number)
  const start = Date.UTC(year, number - 1, 1) - beijingOffset
  const end = Date.UTC(year, number, 1) - beijingOffset - 1
  return [...new Set([start, end].map(t => Number(localDate(iso, t).slice(0, 4))))]
}

export function groupByDay(month, holidays) {
  const events = {}
  const [year, number] = month.split('-').map(Number)
  const first = isoDate(Date.UTC(year, number - 1, 0))
  const last = isoDate(Date.UTC(year, number, 1))
  for (const { iso, date, name } of holidays) {
    if (date < first || date > last) continue
    const segments = beijingSegments(iso, date)
    if (!segments.length) continue
    const from = segments[0]
    const to = segments.at(-1)
    const range = from.date + ' ' + from.start + ' – ' + to.date + ' ' + to.end
    for (const segment of segments) {
      if (!segment.date.startsWith(month)) continue
      const entries = events[segment.date] ??= []
      entries.push({ ...segment, iso, name, range, localDate: date })
    }
  }
  for (const entries of Object.values(events)) {
    entries.sort((a, b) => a.start.localeCompare(b.start))
  }
  return events
}
