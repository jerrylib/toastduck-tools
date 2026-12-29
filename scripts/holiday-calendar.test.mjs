import test from 'node:test'
import assert from 'node:assert/strict'
import * as calendar from '../src/lib/holidayCalendar.js'
import * as data from '../src/lib/holidayData.js'
import { findCountries } from '../src/lib/countries.js'

test('阿联酋、泰国、孟加拉国可搜索并同时恢复选择', () => {
  assert.deepEqual(calendar.parseCodes('["AE","TH","BD"]'), ['AE', 'TH', 'BD'])
  for (const [query, iso] of [['阿联酋', 'AE'], ['泰国', 'TH'], ['孟加拉', 'BD']]) {
    assert.ok(findCountries(query).some(c => c.iso === iso && calendar.holidayCountries.includes(c)))
  }
})

test('三国的全国假日按各自首都时间分日，次日保留尾段', () => {
  const days = ['AE', 'TH', 'BD'].flatMap(iso => data.localHolidays(iso, 2026) ?? [])
  const events = calendar.groupByDay('2026-12', days)
  for (const [iso, day, start] of [['AE', 2, '04:00'], ['TH', 10, '01:00'], ['BD', 16, '02:00']]) {
    const key = n => '2026-12-' + String(n).padStart(2, '0')
    assert.ok(events[key(day)]?.some(e => e.iso === iso && e.start === start && e.end === '24:00'))
    assert.ok(events[key(day + 1)].some(e => e.iso === iso && e.start === '00:00' && e.end === start))
  }
})

test('泰国泼水节与孟加拉新年同日，保留泰国周末补休及跨年尾段', () => {
  const th = data.localHolidays('TH', 2026) ?? []
  const bd = data.localHolidays('BD', 2026) ?? []
  const events = calendar.groupByDay('2026-04', [...th, ...bd])
  assert.ok(events['2026-04-14']?.some(e => e.iso === 'BD' && e.name.includes('新年')))
  for (const d of [13, 14, 15]) assert.ok(th.some(e => e.date === '2026-04-' + d && e.name.includes('泼水节')))
  assert.ok(th.some(e => e.date === '2026-12-07' && e.name.includes('补休')))
  const jan = calendar.groupByDay('2027-01', [...th, ...data.localHolidays('TH', 2027)])
  assert.deepEqual(jan['2027-01-01'].map(e => [e.start, e.end]), [['00:00', '01:00'], ['01:00', '24:00']])
})

test('三国年度数据无重复或溢出，待确认的开斋节连休标明预计', () => {
  for (const iso of ['AE', 'TH', 'BD']) {
    for (let year = 2024; year <= 2030; year++) {
      const days = data.localHolidays(iso, year)
      assert.ok(days?.length)
      assert.ok(days.every(d => d.iso === iso && d.date.startsWith(year + '-')))
      assert.equal(new Set(days.map(d => d.date)).size, days.length)
    }
    if (iso !== 'TH') {
      const eid = data.localHolidays(iso, 2027).filter(e => e.name.includes('开斋节'))
      assert.ok(eid.length >= 3 && eid.every(e => e.name.includes('预计')))
    }
  }
})

test('调移后的国庆日替换原日期，同日多个节日合并，泰国跨年补休顺延至工作日', () => {
  const ae = data.localHolidays('AE', 2025)
  assert.deepEqual(ae.filter(d => d.name.includes('国庆日')).map(d => d.date), ['2025-12-01', '2025-12-02'])
  const may = data.localHolidays('BD', 2026).find(d => d.date === '2026-05-01')
  assert.match(may.name, /劳动节、预计·佛诞节/)
  assert.ok(data.localHolidays('TH', 2029).some(d => d.date === '2029-01-02' && d.name.includes('除夕补休')))
})

test('日本元旦在北京跨年，两个日期各显示实际覆盖时段', () => {
  assert.deepEqual(calendar.beijingSegments('JP', '2027-01-01'), [
    { date: '2026-12-31', start: '23:00', end: '24:00' },
    { date: '2027-01-01', start: '00:00', end: '23:00' },
  ])
})

test('同一时区恰好覆盖全天，不产生次日零时的空事件', () => {
  assert.deepEqual(calendar.beijingSegments('CN', '2026-10-01'), [
    { date: '2026-10-01', start: '00:00', end: '24:00' },
  ])
})

test('首都夏令时切换当天的起止偏移分别计算', () => {
  assert.deepEqual(calendar.beijingSegments('US', '2026-03-08'), [
    { date: '2026-03-08', start: '13:00', end: '24:00' },
    { date: '2026-03-09', start: '00:00', end: '12:00' },
  ])
})

test('跨年月份加载相邻年份，保留两国重叠的时段', () => {
  assert.deepEqual(calendar.yearsForMonth('JP', '2026-12'), [2026, 2027])
  assert.deepEqual(calendar.yearsForMonth('US', '2027-01'), [2026, 2027])
  assert.deepEqual(calendar.yearsForMonth('CN', '2026-12'), [2026])
  const events = calendar.groupByDay('2026-12', [
    { iso: 'JP', date: '2027-01-01', name: '元旦' },
    { iso: 'US', date: '2026-12-31', name: '假日' },
  ])
  assert.deepEqual(Object.keys(events), ['2026-12-31'])
  assert.deepEqual(events['2026-12-31'].map(e => e.iso), ['US', 'JP'])
  assert.equal(events['2026-12-31'][1].range, '2026-12-31 23:00 – 2027-01-01 23:00')
})

test('恢复多选时去重、过滤未知国家，区分清空与无效存储', () => {
  assert.deepEqual(calendar.parseCodes('["US","JP","US","XX",42]'), ['US', 'JP'])
  assert.deepEqual(calendar.parseCodes('[]'), [])
  assert.ok(calendar.parseCodes('{').includes('CN'))
  assert.ok(calendar.parseCodes(null).includes('CN'))
})

test('首列为星期一，闰年二月保留 29 日并填满整周', () => {
  const days = calendar.monthCells('2024-02')
  assert.equal(days.length, 35)
  assert.equal(days[3], '2024-02-01')
  assert.equal(days[31], '2024-02-29')
  assert.equal(days[32], null)
  assert.equal(calendar.monthCells('2026-03').length, 42)
})

test('春节包含连续休假日期，排除调休上班日', () => {
  const dates = data.localHolidays('CN', 2026).map(e => e.date)
  assert.equal(dates.filter(d => d.startsWith('2026-02')).length, 9)
  assert.ok(dates.includes('2026-02-23'))
  assert.ok(!dates.includes('2026-02-14'))
})

test('美国周六假日提前到周五补休，包括次年元旦', () => {
  const days = data.localHolidays('US', 2026)
  assert.ok(days.some(e => e.date === '2026-07-03' && e.name.includes('补休')))
  assert.ok(data.localHolidays('US', 2027).some(e => e.date === '2027-12-31'))
})

test('日本黄金周补休和两个节日之间的国民假日', () => {
  const dates = data.localHolidays('JP', 2026).map(e => e.date)
  assert.ok(dates.includes('2026-05-06'))
  assert.ok(dates.includes('2026-09-22'))
})

test('英国圣诞节与节礼日周末补休不冲突，耶稣受难日随复活节移动', () => {
  const dates = data.localHolidays('GB', 2027).map(e => e.date)
  for (const date of ['2027-12-27', '2027-12-28', '2027-03-26']) assert.ok(dates.includes(date))
})

test('法国和德国共享复活节星期一，各自保留全国性节日', () => {
  const fr = data.localHolidays('FR', 2026)
  const de = data.localHolidays('DE', 2026)
  for (const days of [fr, de]) assert.ok(days.some(e => e.date === '2026-04-06'))
  assert.ok(fr.some(e => e.date === '2026-07-14'))
  assert.ok(de.some(e => e.date === '2026-10-03'))
})

test('外部数据排除地方性假期、纪念日和调休工作日', () => {
  const day = { date: '2026-01-01', global: true, types: ['Public'], name: 'New Year' }
  assert.deepEqual(data.publicDays('CA', 2026, [day, { ...day, global: false }, { ...day, types: ['Observance'] }]),
    [{ iso: 'CA', name: 'New Year', date: '2026-01-01' }])
  assert.deepEqual(data.publicDays('CN', 2026, { days: [
    { ...day, isOffDay: false }, { ...day, isOffDay: true },
  ] }), [{ iso: 'CN', name: 'New Year', date: '2026-01-01' }])
  assert.throws(() => data.publicDays('CA', 2026, []))
  assert.throws(() => data.publicDays('CA', 2026, [{ ...day, date: '2026-02-30' }]))
  assert.throws(() => data.publicDays('CN', 2026, { days: [{ ...day, isOffDay: false }] }))
})
