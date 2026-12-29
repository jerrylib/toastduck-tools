import { isoDate } from './holidayCalendar.js'
import { regionalHolidays, regionalCodes } from './regionalHolidays.js'

// 国务院办公厅各年节假日安排通知，记录连续放假区间，不含周末补班。
const chinaBreaks = {
  2024: [[1, 1, 1, '元旦'], [2, 10, 17, '春节'], [4, 4, 6, '清明节'], [5, 1, 5, '劳动节'],
    [6, 8, 10, '端午节'], [9, 15, 17, '中秋节'], [10, 1, 7, '国庆节']],
  2025: [[1, 1, 1, '元旦'], [1, 28, 31, '春节'], [2, 1, 4, '春节'], [4, 4, 6, '清明节'],
    [5, 1, 5, '劳动节'], [5, 31, 31, '端午节'], [6, 1, 2, '端午节'], [10, 1, 8, '国庆节、中秋节']],
  2026: [[1, 1, 3, '元旦'], [2, 15, 23, '春节'], [4, 4, 6, '清明节'], [5, 1, 5, '劳动节'],
    [6, 19, 21, '端午节'], [9, 25, 27, '中秋节'], [10, 1, 7, '国庆节']],
}

export function localHolidays(iso, year) {
  if (regionalCodes.includes(iso)) return regionalHolidays(iso, year)
  const days = []
  const add = (ms, name) => days.push({ iso, date: isoDate(ms), name })
  const date = (month, day) => Date.UTC(year, month - 1, day)
  const weekday = ms => new Date(ms).getUTCDay()
  const shift = (ms, count) => ms + count * 86400000
  const monday = (month, nth) => date(month, 1 + (8 - weekday(date(month, 1))) % 7 + 7 * (nth - 1))
  const lastMonday = month => date(month + 1, -((weekday(date(month + 1, 0)) + 6) % 7))

  if (iso === 'CN' && chinaBreaks[year]) {
    for (const [month, first, last, name] of chinaBreaks[year]) {
      for (let day = first; day <= last; day++) add(date(month, day), name)
    }
    return days
  }
  if (year < 2024 || year > 2030) return null

  if (iso === 'US') {
    // 美国联邦假日，固定日期落在周末时另列工作日补休。
    for (const [month, day, name] of [[1, 1, '元旦'], [6, 19, '六月节'], [7, 4, '独立日'],
      [11, 11, '退伍军人节'], [12, 25, '圣诞节'], [13, 1, '元旦']]) {
      const ms = date(month, day)
      if (month <= 12) add(ms, name)
      const offset = [0, 6].includes(weekday(ms)) ? (weekday(ms) === 6 ? -1 : 1) : 0
      if (offset && new Date(shift(ms, offset)).getUTCFullYear() === year) {
        add(shift(ms, offset), name + '补休')
      }
    }
    add(monday(1, 3), '马丁·路德·金纪念日')
    add(monday(2, 3), '总统日')
    add(lastMonday(5), '阵亡将士纪念日')
    add(monday(9, 1), '劳动节')
    add(monday(10, 2), '哥伦布日')
    add(date(11, 22 + (11 - weekday(date(11, 1))) % 7), '感恩节')
  } else if (iso === 'JP') {
    const holidays = new Map([
      [date(1, 1), '元旦'], [monday(1, 2), '成人节'], [date(2, 11), '建国纪念日'],
      [date(2, 23), '天皇诞生日'], [date(3, year === 2027 ? 21 : 20), '春分日'],
      [date(4, 29), '昭和日'], [date(5, 3), '宪法纪念日'], [date(5, 4), '绿之日'],
      [date(5, 5), '儿童节'], [monday(7, 3), '海之日'], [date(8, 11), '山之日'],
      [monday(9, 3), '敬老日'], [date(9, year % 4 === 0 ? 22 : 23), '秋分日'],
      [monday(10, 2), '体育日'], [date(11, 3), '文化日'], [date(11, 23), '劳动感谢日'],
    ])
    for (const [ms, name] of holidays) {
      add(ms, name)
      if (weekday(ms) === 0) {
        let next = shift(ms, 1)
        while (holidays.has(next)) next = shift(next, 1)
        add(next, name + '补休')
      }
      if (!holidays.has(shift(ms, 1)) && holidays.has(shift(ms, 2))) {
        add(shift(ms, 1), '国民假日')
      }
    }
  } else if (['GB', 'FR', 'DE'].includes(iso)) {
    const easter = Date.parse(year + '-' + ['03-31', '04-20', '04-05', '03-28', '04-16', '04-01', '04-21'][year - 2024])
    add(date(1, 1), '元旦')
    add(date(12, 25), '圣诞节')
    if (iso !== 'FR') {
      add(shift(easter, -2), '耶稣受难日')
      add(date(12, 26), '节礼日')
    }
    if (iso === 'GB') {
      // 仅列英国各地共有的银行假日。
      add(monday(5, 1), '五月初银行假日')
      add(lastMonday(5), '春季银行假日')
      const jan = weekday(date(1, 1))
      if (jan === 6 || jan === 0) add(date(1, jan === 6 ? 3 : 2), '元旦补休')
      for (const d of [25, 26]) {
        if ([0, 6].includes(weekday(date(12, d)))) add(date(12, d + 2), d === 25 ? '圣诞节补休' : '节礼日补休')
      }
    } else {
      add(shift(easter, 1), '复活节星期一')
      add(shift(easter, 39), '耶稣升天节')
      add(shift(easter, 50), '圣灵降临节星期一')
      add(date(5, 1), '劳动节')
      if (iso === 'FR') {
        add(date(5, 8), '欧洲胜利日')
        add(date(7, 14), '国庆节')
        add(date(8, 15), '圣母升天节')
        add(date(11, 1), '诸圣节')
        add(date(11, 11), '停战纪念日')
      } else {
        add(date(10, 3), '德国统一日')
      }
    }
  } else {
    return null
  }
  return days
}

export function publicDays(iso, year, payload) {
  const rows = iso === 'CN' ? payload?.days : payload
  if (!Array.isArray(rows) || !rows.length) throw new Error('缺少假日数据')
  const days = rows
    .filter(row => iso === 'CN' ? row.isOffDay === true : row.global === true && row.types?.includes('Public'))
    .filter(row => row.date.startsWith(year + '-'))
    .map(({ date, name }) => ({ iso, date, name }))
  if (!days.length || days.some(d => typeof d.name !== 'string' || isoDate(Date.parse(d.date)) !== d.date)) {
    throw new Error('无有效的全国假日数据')
  }
  return days
}

const cache = new Map()

export async function fetchHolidays(iso, year) {
  const url = iso === 'CN'
    ? 'https://cdn.jsdelivr.net/gh/NateScarlet/holiday-cn@master/' + year + '.json'
    : 'https://date.nager.at/api/v3/PublicHolidays/' + year + '/' + iso
  if (!cache.has(url)) {
    const request = fetch(url, { signal: AbortSignal.timeout(12000) })
      .then(response => {
        if (!response.ok) throw new Error('假日数据不可用')
        return response.json()
      })
      .then(payload => publicDays(iso, year, payload))
      .catch(error => {
        cache.delete(url)
        throw error
      })
    cache.set(url, request)
  }
  return cache.get(url)
}
