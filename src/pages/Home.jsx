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

// 从 ISO 两位码生成本地国旗 emoji；不支持国旗的系统会退化成两位字母
function flagEmoji(iso) {
  if (!/^[A-Z]{2}$/.test(iso)) return iso
  return iso.replace(/[A-Z]/g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)))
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
  if (hour >= 5 && hour < 11) return { label: '早晨', icon: '🌅' }
  if (hour >= 11 && hour < 17) return { label: '白天', icon: '☀️' }
  if (hour >= 17 && hour < 20) return { label: '傍晚', icon: '🌆' }
  return { label: '夜晚', icon: '🌙' }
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
  if (diff === 0) return '比北京 0h'
  const sign = diff > 0 ? '+' : '-'
  const abs = Math.abs(diff)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `比北京 ${sign}${h}h${m ? ` ${m}m` : ''}`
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
        secondPercent: (parts.second / 60) * 100,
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
    <div className="page clock-page">
      <div className="time-toolbar">
        <div className="time-toolbar-text">
          <h2>各国时间</h2>
          <p className="time-hint">
            查看世界各国的当前时间、日期与时区，轻松掌握全球时间动态；输入国际电话区号（中国 86、孟加拉 880）、国家名、首都名、拼音或英文名可自行增删。
          </p>
        </div>
        <form className="time-search" onSubmit={handleSubmit}>
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5 21 21" />
            </svg>
            <input
              type="text"
              value={keyword}
              onChange={handleKeywordChange}
              placeholder="区号 / 国家名"
              aria-label="输入国际电话区号、国家名或拼音"
              autoComplete="off"
            />
          </div>
          <button type="submit">添加</button>
        </form>
      </div>

      {error && <p className="time-error" role="alert">{error}</p>}

      {suggestions.length > 0 && (
        <div className="time-candidates">
          <p className="time-hint">匹配到 {matches.length} 个，点一个添加：</p>
          <div className="candidate-list">
            {suggestions.map((country) => (
              <button key={country.iso} type="button" onClick={() => addCountry(country)}>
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
          {rows.map((row, index) => (
            <div
              key={row.country.iso}
              className={`time-card${row.isHome ? ' home' : ''} ${row.isDay ? 'day' : 'night'}`}
              style={{ animationDelay: `${Math.min(index, 11) * 60}ms` }}
              aria-label={`${row.country.name} ${row.country.capital} ${row.clock}`}
            >
              <button
                type="button"
                className="time-remove"
                title={`删除 ${row.country.name}`}
                aria-label={`删除 ${row.country.name}`}
                onClick={() => removeCountry(row.country)}
              >
                ×
              </button>

              <div className="card-top">
                <div className="card-identity">
                  <span className="flag-badge" role="img" aria-label={`${row.country.name} 国旗`}>
                    {flagEmoji(row.country.iso)}
                  </span>
                  <div className="identity-text">
                    <h3>{row.country.name}</h3>
                    <p className="sub">首都 · {row.country.capital}</p>
                  </div>
                </div>
                <span className="capital-side">{row.country.capital}</span>
              </div>

              <p className="clock">{row.clock}</p>
              <p className="date">{row.dateLabel}</p>

              <div className="chips">
                <span className="chip">
                  {row.phase.icon} {row.phase.label}
                </span>
                <span className="chip">{row.offsetLabel}</span>
                <span className="chip">{row.diff}</span>
              </div>

              <div className="sec-bar" aria-hidden="true">
                <i style={{ width: `${row.secondPercent}%` }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="time-empty">
          <p>还没有添加国家。</p>
          <button type="button" onClick={() => updateCodes(DEFAULT_CODES)}>
            恢复默认国家
          </button>
        </div>
      )}
    </div>
  )
}

export default Home
