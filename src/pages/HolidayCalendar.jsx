import { Icon, ToolHeader } from '../components/ToolUI'
import { useEffect, useMemo, useRef, useState } from 'react'
import { findCountries, getCountry } from '../lib/countries.js'
import {
  beijingToday, defaultCodes, groupByDay, holidayCountries, isoDate, monthCells, parseCodes, yearsForMonth,
} from '../lib/holidayCalendar.js'
import { fetchHolidays, localHolidays } from '../lib/holidayData.js'
import { regionalCodes, hasAnnualData } from '../lib/regionalHolidays.js'
import './HolidayCalendar.css'

const storageKey = 'toastduck.holidayCalendar'
const week = ['一', '二', '三', '四', '五', '六', '日']
const favorites = [...defaultCodes, 'FR', 'DE', ...regionalCodes]
const palette = ['#ff938b', '#69decc', '#83baff', '#ffcd77', '#c3a3ff', '#f6a5d8', '#b5db7c', '#ffab72', '#76deff']

function color(iso) {
  const index = favorites.includes(iso) ? favorites.indexOf(iso) : holidayCountries.findIndex(c => c.iso === iso)
  return { '--country': palette[index % palette.length] }
}

function readSelection() {
  try {
    return parseCodes(localStorage.getItem(storageKey))
  } catch {
    return defaultCodes
  }
}

function useCalendarData(month, codes) {
  const [results, setResults] = useState({})
  const [attempt, setAttempt] = useState(0)
  const requests = useMemo(() => codes.flatMap(iso =>
    yearsForMonth(iso, month).map(year => ({ iso, year, key: iso + year, local: localHolidays(iso, year) })),
  ), [month, codes])

  useEffect(() => {
    let active = true
    for (const { iso, year, key, local } of requests) {
      if (local) continue
      fetchHolidays(iso, year).then(
        days => { if (active) setResults(prev => ({ ...prev, [key]: days })) },
        () => { if (active) setResults(prev => ({ ...prev, [key]: null })) },
      )
    }
    return () => { active = false }
  }, [requests, attempt])

  const events = useMemo(() => groupByDay(month, requests.flatMap(({ local, key }) => local ?? results[key] ?? [])),
    [month, requests, results])
  const missing = requests.filter(({ key }) => results[key] === null)
  const pending = requests.some(({ local, key }) => !local && results[key] === undefined)
  function retry() {
    setResults(prev => Object.fromEntries(Object.entries(prev).filter(([, value]) => value)))
    setAttempt(n => n + 1)
  }
  return { events, missing, pending, retry }
}

function CountryPicker({ codes, onChange }) {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const matches = query.trim()
    ? findCountries(query).filter(c => holidayCountries.includes(c))
    : holidayCountries

  function checkbox(iso) {
    const checked = codes.includes(iso)
    return (
      <label key={iso} style={color(iso)}>
        <input type="checkbox" checked={checked}
          onChange={() => onChange(checked ? codes.filter(c => c !== iso) : [...codes, iso])} />
        {checked && <Icon name="tick" />}
        {getCountry(iso).name}
      </label>
    )
  }

  return (
    <div className="hc-countries">
      {[...new Set([...favorites, ...codes])].map(checkbox)}
      <button className="hc-more" onClick={() => dialog.current.showModal()}><Icon name="plus" />更多国家</button>
      <span className="hc-count">已选 {codes.length} 个国家和地区</span>
      <dialog ref={dialog} onClose={() => setQuery('')} aria-label="选择国家和地区">
        <div className="hc-row">
          <h3>国家和地区 · 已选 {codes.length}</h3>
          <button onClick={() => dialog.current.close()}>完成</button>
        </div>
        <input type="search" autoFocus value={query} aria-label="搜索国家和地区"
          onChange={e => setQuery(e.target.value)} placeholder="搜索国家、首都、拼音或区号" />
        <div className="hc-options">
          {matches.map(c => checkbox(c.iso))}
          {!matches.length && <p>未找到有假日数据的国家或地区</p>}
        </div>
        <div className="hc-row">
          <button onClick={() => onChange([])}>清空选择</button>
          <button onClick={() => onChange(defaultCodes)}>恢复默认</button>
        </div>
      </dialog>
    </div>
  )
}

function CalendarGrid({ month, today, events }) {
  const [selected, setSelected] = useState('')
  const details = useRef(null)
  return (
    <>
      <div className="hc-grid">
        {week.map(day => <span className="hc-week" key={day}>周{day}</span>)}
        {monthCells(month).map((date, index) => {
          if (!date) return <div key={index} className="hc-empty" />
          const entries = events[date] ?? []
          return (
            <button key={date} className="hc-day" disabled={!entries.length}
              aria-current={today === date ? 'date' : undefined}
              aria-label={date + ' ' + entries.map(e => getCountry(e.iso).name + e.name + ' ' + e.start + '–' + e.end).join('，')}
              onClick={() => { setSelected(date); details.current.showModal() }}>
              <span className="hc-number">{Number(date.slice(-2))}</span>
              <span className="hc-bars">
                {entries.slice(0, 2).map((entry, i) => (
                  <span key={i} style={color(entry.iso)} className="hc-bar">
                    <strong>{getCountry(entry.iso).name} · {entry.name}</strong>
                    <span>{entry.start}–{entry.end}</span>
                  </span>
                ))}
                {entries.length > 2 && <span className="hc-extra">+{entries.length - 2}</span>}
              </span>
            </button>
          )
        })}
      </div>
      <dialog ref={details} aria-label="假日详情">
        <div className="hc-row">
          <h3>{selected} · 北京时间</h3>
          <button onClick={() => details.current.close()}>关闭</button>
        </div>
        {events[selected]?.map((entry, i) => (
          <div className="hc-detail" style={color(entry.iso)} key={i}>
            <strong>{getCountry(entry.iso).name} · {entry.name}</strong>
            <b>{entry.start}–{entry.end}</b>
            <p>完整时段 {entry.range}</p>
            <p>{getCountry(entry.iso).capital}当地日期 {entry.localDate}</p>
          </div>
        ))}
      </dialog>
    </>
  )
}

export default function HolidayCalendar() {
  const [today, setToday] = useState(beijingToday)
  const [month, setMonth] = useState(() => today.slice(0, 7))
  const [codes, setCodes] = useState(readSelection)
  const [saveError, setSaveError] = useState(false)
  const { events, pending, missing, retry } = useCalendarData(month, codes)
  const [year, number] = month.split('-').map(Number)

  useEffect(() => {
    const timer = setInterval(() => setToday(beijingToday()), 30000)
    return () => clearInterval(timer)
  }, [])

  function choose(next) {
    setCodes(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }

  const go = delta => setMonth(isoDate(Date.UTC(year, number - 1 + delta, 1)).slice(0, 7))
  return (
    <main className="tool holiday-calendar">
      <ToolHeader title="节假日历" caption="HOLIDAY CALENDAR">
        <span className="hc-zone"><Icon name="clock" />北京时间 UTC+8</span>
      </ToolHeader>
      <CountryPicker codes={codes} onChange={choose} />
      {saveError && <p role="alert">浏览器无法保存选择，本次浏览仍可使用。</p>}
      <div role="status">
        {codes.some(iso => regionalCodes.includes(iso)) && (
          <p>{hasAnnualData(year)
            ? '标有「预计」的假日可能因观月或政府调休而变动，请以当地公告为准。'
            : '阿联酋、泰国和孟加拉国本年仅列固定假日及预计补休，未收录年度浮动假期。'}</p>
        )}
        {!codes.length && <p>请勾选国家或地区以查看假日。</p>}
        {pending && <p>正在加载假日…</p>}
        {missing.length > 0 && <p className="hc-warning">
          {missing.map(r => getCountry(r.iso).name + ' ' + r.year).join('、')} 的假日数据暂不可用
          <button onClick={retry}>重试</button>
        </p>}
        {!!codes.length && !pending && !missing.length && !Object.keys(events).length && <p>所选国家和地区本月没有收录的公共假日。</p>}
      </div>
      <div className="panel hc-panel">
        <div className="hc-row hc-toolbar">
          <h2 aria-live="polite">{year} 年 {number} 月</h2>
          <div>
            <button aria-label="上个月" disabled={month === '2000-01'} onClick={() => go(-1)}><Icon name="left" /></button>
            <button onClick={() => setMonth(beijingToday().slice(0, 7))}>今天</button>
            <button aria-label="下个月" disabled={month === '2099-12'} onClick={() => go(1)}><Icon name="right" /></button>
          </div>
        </div>
        <CalendarGrid month={month} today={today} events={events} />
      </div>
      <footer className="tool-footer"><span><Icon name="info" />跨日假期按北京时间分段显示，点击假日查看详情。</span><span>数据来自内置假日安排、holiday-cn 和 Nager.Date，临时调整以当地公告为准。</span></footer>
    </main>
  )
}
