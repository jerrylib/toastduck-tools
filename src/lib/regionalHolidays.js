// 表项为当地公历的 [月, 日, 节名, 连休天数]。观月结果、移动假期和特别放假安排
// 需逐年核对，未核实的日期不作为官方时间展示。
export const regionalCodes = ['AE', 'TH', 'BD']

const fixed = {
  AE: [[1, 1, '元旦'], [12, 2, '国庆日', 2]],
  TH: [
    [1, 1, '元旦'], [4, 6, '却克里王朝纪念日'], [4, 13, '泼水节', 3],
    [5, 4, '加冕纪念日'], [6, 3, '王后诞辰'], [7, 28, '国王诞辰'],
    [8, 12, '王太后诞辰'], [10, 13, '拉玛九世纪念日'], [10, 23, '朱拉隆功纪念日'],
    [12, 5, '国庆日'], [12, 10, '宪法日'], [12, 31, '除夕'],
  ],
  BD: [
    [2, 21, '烈士日与国际母语日'], [3, 26, '独立日'], [4, 14, '孟加拉新年'],
    [5, 1, '劳动节'], [12, 16, '胜利日'], [12, 25, '圣诞节'],
  ],
}

const annual = {
  AE: {
    2024: [[4, 8, '开斋节', 5], [6, 15, '阿拉法特日'], [6, 16, '宰牲节', 3],
      [7, 7, '伊斯兰新年'], [9, 15, '圣纪节']],
    2025: [[3, 30, '开斋节', 3], [6, 5, '阿拉法特日'], [6, 6, '宰牲节', 3],
      [6, 27, '伊斯兰新年'], [9, 5, '圣纪节'], [12, 1, '国庆日', 2]],
    2026: [[3, 19, '开斋节', 4], [5, 26, '阿拉法特日'], [5, 27, '宰牲节', 3],
      [6, 16, '伊斯兰新年'], [8, 25, '圣纪节']],
    2027: [[3, 9, '开斋节', 3], [5, 15, '阿拉法特日'], [5, 16, '宰牲节', 3],
      [6, 6, '伊斯兰新年'], [8, 14, '圣纪节']],
  },
  TH: {
    2024: [[2, 24, '万佛节'], [4, 12, '泼水节特别假日'], [5, 22, '卫塞节'],
      [7, 20, '三宝佛节'], [7, 21, '守夏节']],
    2025: [[2, 12, '万佛节'], [5, 11, '卫塞节'], [6, 2, '特别假日'],
      [7, 10, '三宝佛节'], [7, 11, '守夏节'], [8, 11, '特别假日']],
    2026: [[1, 2, '元旦特别假日'], [3, 3, '万佛节'], [5, 31, '卫塞节'],
      [7, 29, '三宝佛节'], [7, 30, '守夏节']],
    2027: [[2, 20, '万佛节'], [5, 20, '卫塞节'], [7, 18, '三宝佛节'], [7, 19, '守夏节']],
  },
  BD: {
    2024: [[2, 26, '舍巴拉特节'], [3, 17, '谢赫穆吉布诞辰'], [4, 5, '斋月最后一个主麻日'],
      [4, 7, '盖德尔夜'], [4, 10, '开斋节', 3], [5, 22, '佛诞节'], [6, 16, '宰牲节', 3],
      [7, 17, '阿舒拉日'], [8, 26, '黑天诞辰'], [9, 16, '圣纪节'], [10, 13, '杜尔迦节']],
    2025: [[2, 15, '舍巴拉特节'], [3, 28, '盖德尔夜与斋月最后一个主麻日'], [3, 29, '开斋节', 5],
      [5, 11, '佛诞节'], [6, 5, '宰牲节', 6], [7, 6, '阿舒拉日'], [8, 5, '七月起义日'],
      [8, 16, '黑天诞辰'], [9, 6, '圣纪节'], [10, 1, '杜尔迦节', 2]],
    2026: [[2, 4, '舍巴拉特节'], [3, 17, '盖德尔夜'], [3, 19, '开斋节', 5],
      [5, 1, '佛诞节'], [5, 26, '宰牲节', 6], [6, 26, '阿舒拉日'], [8, 5, '七月起义日'],
      [8, 26, '圣纪节'], [9, 4, '黑天诞辰'], [10, 20, '杜尔迦节', 2]],
    2027: [[1, 24, '舍巴拉特节'], [3, 5, '斋月最后一个主麻日'], [3, 7, '盖德尔夜'], [3, 8, '开斋节', 5],
      [5, 15, '宰牲节', 6], [5, 20, '佛诞节'], [6, 16, '阿舒拉日'], [8, 5, '七月起义日'],
      [8, 15, '圣纪节'], [8, 25, '黑天诞辰'], [10, 8, '杜尔迦节', 2]],
  },
}

export function hasAnnualData(year) {
  return regionalCodes.every(iso => annual[iso][year])
}

export function regionalHolidays(iso, year) {
  const days = new Map()
  const substitutes = []
  const date = ms => new Date(ms).toISOString().slice(0, 10)
  const weekend = ms => [0, 6].includes(new Date(ms).getUTCDay())
  const overrides = annual[iso][year] ?? []

  function add([month, first, name, count = 1], estimated) {
    const label = estimated ? '预计·' + name : name
    let overlapsWeekend = false
    for (let n = 0; n < count; n++) {
      const ms = Date.UTC(year, month - 1, first + n)
      const key = date(ms)
      days.set(key, days.has(key) ? days.get(key) + '、' + label : label)
      if (weekend(ms)) overlapsWeekend = true
    }
    // 泰国同一连续节期只补一天，避开其他假日和已排定的补休。
    if (iso === 'TH' && overlapsWeekend) {
      substitutes.push([Date.UTC(year, month - 1, first + count), '预计·' + name + '补休'])
    }
  }

  for (const item of fixed[iso]) {
    if (!overrides.some(([, , name]) => name === item[2])) add(item, false)
  }
  for (const item of overrides) add(item, true)
  // 2023 年末的泰国补休已提前至 12 月 29 日。
  if (iso === 'TH' && year !== 2024 && weekend(Date.UTC(year, 0, 0))) {
    substitutes.push([Date.UTC(year, 0, 1), '预计·除夕补休'])
  }
  for (let [ms, label] of substitutes) {
    while (weekend(ms) || days.has(date(ms))) ms += 86400000
    if (new Date(ms).getUTCFullYear() === year) days.set(date(ms), label)
  }
  return Array.from(days, ([date, name]) => ({ iso, date, name }))
}
