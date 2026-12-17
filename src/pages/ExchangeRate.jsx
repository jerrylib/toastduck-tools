import { useEffect, useState } from 'react'

const CURRENCIES = [
  { code: 'USD', name: '美元' },
  { code: 'EUR', name: '欧元' },
  { code: 'JPY', name: '日元' },
  { code: 'GBP', name: '英镑' },
  { code: 'AUD', name: '澳大利亚元' },
  { code: 'CAD', name: '加拿大元' },
  { code: 'CHF', name: '瑞士法郎' },
  { code: 'HKD', name: '港币' },
  { code: 'SGD', name: '新加坡元' },
  { code: 'NZD', name: '新西兰元' },
  { code: 'KRW', name: '韩元' },
  { code: 'INR', name: '印度卢比' },
  { code: 'THB', name: '泰铢' },
  { code: 'MYR', name: '马来西亚林吉特' },
  { code: 'IDR', name: '印尼盾' },
  { code: 'PHP', name: '菲律宾比索' },
  { code: 'AED', name: '阿联酋迪拉姆' },
  { code: 'SAR', name: '沙特里亚尔' },
  { code: 'VND', name: '越南盾' },
  { code: 'TWD', name: '新台币' },
]
const CURRENCY_STORAGE_KEY = 'toastduck.exchangeRate.currencies'
const DEFAULT_CURRENCIES = ['USD', 'EUR', 'AED']

function getSavedCurrencies() {
  try {
    const saved = JSON.parse(localStorage.getItem(CURRENCY_STORAGE_KEY))
    if (!Array.isArray(saved)) return DEFAULT_CURRENCIES
    const selected = CURRENCIES.map(({ code }) => code).filter((code) => saved.includes(code))
    return selected.length ? selected : DEFAULT_CURRENCIES
  } catch {
    return DEFAULT_CURRENCIES
  }
}

function ExchangeRate() {
  const [amount, setAmount] = useState('')
  const [inputCurrency, setInputCurrency] = useState('CNY')
  const [visibleCurrencies, setVisibleCurrencies] = useState(getSavedCurrencies)
  const [rates, setRates] = useState(null)
  const [loading, setLoading] = useState(true)
  const [queryTime, setQueryTime] = useState('')
  const [error, setError] = useState('')

  const fetchRates = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('https://open.er-api.com/v6/latest/CNY')
      if (!response.ok) throw new Error('获取汇率失败')
      const data = await response.json()
      if (data.result !== 'success' || CURRENCIES.some(({ code }) => !Number.isFinite(data.rates?.[code]))) {
        throw new Error('汇率数据无效')
      }
      setRates(data.rates)
      setQueryTime(data.time_last_update_utc || new Date().toLocaleString('zh-CN'))
    } catch {
      setError('获取汇率失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRates()
  }, [])

  const numericAmount = Number(amount)
  const setCurrencyAmount = (currency, value) => {
    setInputCurrency(currency)
    setAmount(value)
  }
  const displayedAmount = (currency) => {
    if (amount === '' || !Number.isFinite(numericAmount)) return ''
    if (inputCurrency === currency) return amount
    if (inputCurrency === 'CNY') return (numericAmount * rates[currency]).toFixed(2)
    return (numericAmount / rates[inputCurrency] * rates[currency]).toFixed(2)
  }
  const toggleCurrency = (code) => {
    setVisibleCurrencies((current) => {
      const next = current.includes(code)
        ? current.filter((item) => item !== code)
        : CURRENCIES.map(({ code: item }) => item).filter((item) => current.includes(item) || item === code)
      localStorage.setItem(CURRENCY_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="page">
      <h1>汇率换算</h1>
      {loading && <p className="loading">加载汇率中...</p>}
      {error && (
        <div>
          <p className="error">{error}</p>
          <button onClick={fetchRates} className="retry-btn">重试</button>
        </div>
      )}
      {rates && (
        <>
          <fieldset className="currency-options">
            <legend>选择要显示的币种</legend>
            {CURRENCIES.map(({ code, name }) => (
              <label key={code}>
                <input
                  type="checkbox"
                  checked={visibleCurrencies.includes(code)}
                  onChange={() => toggleCurrency(code)}
                />
                {code} {name}
              </label>
            ))}
          </fieldset>
          <label className="currency-input cny-input">
            <span className="input-caption">人民币金额</span>
            <input
              type="number"
              min="0"
              step="any"
              value={inputCurrency === 'CNY' ? amount : amount === '' ? '' : (numericAmount / rates[inputCurrency]).toFixed(2)}
              onChange={(event) => {
                setInputCurrency('CNY')
                setAmount(event.target.value)
              }}
              placeholder="输入金额"
              inputMode="decimal"
            />
          </label>
          <div className="currency-results">
            {CURRENCIES.filter(({ code }) => visibleCurrencies.includes(code)).map(({ code, name }) => (
              <div className="currency-result-row" key={code}>
                <label htmlFor={`converted-${code}`}>
                  <strong>{code}</strong>
                  <span>{name} · 可编辑</span>
                </label>
                <input
                  id={`converted-${code}`}
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={displayedAmount(code)}
                  onChange={(event) => setCurrencyAmount(code, event.target.value)}
                  placeholder="换算结果"
                />
              </div>
            ))}
          </div>
          <p className="query-time">汇率更新时间：{queryTime}</p>
          <div className="rate-summary">
            {CURRENCIES.filter(({ code }) => visibleCurrencies.includes(code)).map(({ code }) => (
              <span key={code}>1 CNY = {rates[code].toFixed(4)} {code}</span>
            ))}
          </div>
          <button onClick={fetchRates} className="refresh-btn" disabled={loading}>
            {loading ? '刷新中...' : '刷新汇率'}
          </button>
        </>
      )}
    </div>
  )
}

export default ExchangeRate
