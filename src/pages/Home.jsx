import { Icon, ToolHeader } from '../components/ToolUI'
import './Home.css'
import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_CODES, findCountries, getCountry } from '../lib/countries'

const STORAGE_KEY = 'toastduck.worldClock'
const BEIJING_TZ = 'Asia/Shanghai'

function readSavedCodes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    // 没有存过就给出默认国家；存过空数组说明用户把卡片全删了，保持空
    if (raw === null) return DEFAULT_CODES
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_CODES
    const valid = parsed.filter((iso) => typeof iso === 'string' && getCountry(iso))
    return [...new Set(valid)]
  } catch {
    return DEFAULT_CODES
  }
}

function writeSavedCodes(codes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes))
  } catch {
    // 隐私模式下 localStorage 可能不可写，忽略即可，不影响本次浏览
  }
}

function readParts(date, tz) {
  const fmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const map = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
  const hour = map.hour === '24' ? 0 : Number(map.hour)
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  )
  // 城市本地时间相对 UTC 的偏移（分钟），夏令时由浏览器按 IANA 时区自动处理
  const offset = Math.round((asUtc - date.getTime()) / 60000)
  return { hour, minute: Number(map.minute), second: Number(map.second), offset }
}

function formatDateLabel(date, tz) {
  const label = new Intl.DateTimeFormat('zh-CN', {
    timeZone: tz,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date)
  return label.replace(/星期.*/, (weekday) => ` ${weekday}`)
}

function phaseOf(hour) {
  if (hour >= 5 && hour < 11) return '早晨'
  if (hour >= 11 && hour < 12) return '上午'
  if (hour === 12) return '中午'
  if (hour >= 13 && hour < 17) return '下午'
  if (hour >= 17 && hour < 20) return '傍晚'
  return '夜晚'
}

function formatOffset(minutes) {
  const sign = minutes >= 0 ? '+' : '−'
  const abs = Math.abs(minutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`
}

function formatBeijingDiff(cityOffset, bjOffset) {
  const diff = cityOffset - bjOffset
  if (diff === 0) return '与北京同一时间'
  const sign = diff > 0 ? '快' : '慢'
  const abs = Math.abs(diff)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `${sign} ${h ? `${h} 小时` : ''}${m ? ` ${m} 分` : ''}`
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function Home() {
  const [time, setTime] = useState(new Date())
  const [codes, setCodes] = useState(readSavedCodes)
  const [keyword, setKeyword] = useState('')
  const [error, setError] = useState('')

  // 按整秒对齐刷新，保证秒跳得准
  useEffect(() => {
    let timer
    const scheduleTick = () => {
      timer = setTimeout(() => {
        setTime(new Date())
        scheduleTick()
      }, 1000 - (Date.now() % 1000))
    }
    scheduleTick()
    return () => clearTimeout(timer)
  }, [])

  const countries = useMemo(
    () => codes.map((iso) => getCountry(iso)).filter(Boolean),
    [codes],
  )

  const rows = useMemo(() => {
    const bjOffset = readParts(time, BEIJING_TZ).offset
    return countries.map((country) => {
      const parts = readParts(time, country.tz)
      const phase = phaseOf(parts.hour)
      const isDay = parts.hour >= 6 && parts.hour < 18
      return {
        country,
        phase,
        isDay,
        offsetLabel: formatOffset(parts.offset),
        diff: formatBeijingDiff(parts.offset, bjOffset),
        dateLabel: formatDateLabel(time, country.tz),
        clock: `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`,
        isHome: country.iso === 'CN',
      }
    })
  }, [countries, time])

  // 边输入边给候选：去掉已经加过的国家
  const matches = useMemo(() => {
    const query = keyword.trim()
    if (!query) return []
    return findCountries(query)
  }, [keyword])

  const suggestions = matches.filter((country) => !codes.includes(country.iso)).slice(0, 6)

  const updateCodes = (next) => {
    setCodes(next)
    writeSavedCodes(next)
  }

  const addCountry = (country) => {
    if (!codes.includes(country.iso)) {
      updateCodes([...codes, country.iso])
    }
    setKeyword('')
    setError('')
  }

  const removeCountry = (country) => {
    updateCodes(codes.filter((iso) => iso !== country.iso))
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const query = keyword.trim()
    if (!query) return

    if (matches.length === 0) {
      setError(`没有找到「${query}」对应的国家，试试国际区号（中国 86、尼日利亚 234）、国家名或拼音`)
      return
    }

    if (suggestions.length === 0) {
      setError(`${matches[0].name} 已经在列表里了`)
      return
    }

    if (suggestions.length === 1) {
      addCountry(suggestions[0])
      return
    }

    setError('匹配到多个国家，点下面的结果添加')
  }

  const handleKeywordChange = (event) => {
    setKeyword(event.target.value)
    setError('')
  }

  return (
    <main className="tool clock-page">
      <ToolHeader title="时区时间" caption="WORLD CLOCK">
        <form className="time-search" onSubmit={handleSubmit}>
          <label className="search-box">
            <Icon name="search" />
            <input
              type="search"
              value={keyword}
              onChange={handleKeywordChange}
              placeholder="区号、国家名或首都"
              aria-label="搜索区号、国家名、首都或拼音"
              autoComplete="off"
            />
          </label>
          <button type="submit" className="btn primary"><Icon name="plus" />添加国家</button>
        </form>
      </ToolHeader>

      {error && <p role="alert" className="error">{error}</p>}

      {suggestions.length > 0 && (
        <div className="time-candidates panel">
          <p className="time-hint">匹配到 {matches.length} 个，点一个添加：</p>
          <div className="candidate-list">
            {suggestions.map((country) => (
              <button key={country.iso} className="btn" type="button" onClick={() => addCountry(country)}>
                {country.name}
                <span>
                  {country.capital} · +{country.dial}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {rows.length > 0 ? (
        <div className="world-time">
          {rows.map((row) => (
            <article key={row.country.iso} className={`panel time-card${row.isHome ? ' home' : ''}`}>
              <div className="card-top">
                <span className="country-code">{row.country.iso}</span>
                <h2>{row.country.capital}</h2>
                <button className="time-remove" aria-label={`删除${row.country.name}`}
                  onClick={() => removeCountry(row.country)}>
                  <Icon name="x" />
                </button>
              </div>
              <time dateTime={row.clock} className="clock">
                {row.clock.slice(0, 5)}<span>{row.clock.slice(5)}</span>
              </time>
              <div className="time-detail">
                <span title={row.dateLabel}>{row.dateLabel.replace(/^\d+年/, '').replace('星期', '周')}</span>
                <span><Icon name={row.isDay ? 'sun' : 'moon'} /> {row.phase}</span>
              </div>
              <div className="time-detail time-offset">
                <span>{row.country.name} · {row.offsetLabel}</span>
                <span>{row.isHome ? '北京时间' : row.diff}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="time-empty panel">
          <p>还没有添加国家。</p>
          <button className="btn" onClick={() => updateCodes(DEFAULT_CODES)}>恢复默认国家</button>
        </div>
      )}
      <footer className="tool-footer">
        <span><Icon name="clock" />北京时间 {formatDateLabel(time, BEIJING_TZ)}</span>
        <span>已添加 {rows.length} 个地区</span>
      </footer>
    </main>
  )
}

export default Home
