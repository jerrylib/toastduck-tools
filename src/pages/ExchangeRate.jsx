import { useEffect, useState } from 'react'

import { Icon, ToolHeader } from '../components/ToolUI'
import './ExchangeRate.css'

const symbols = {
  CNY: '¥', USD: '$', EUR: '€', JPY: '¥', GBP: '£', AUD: 'A$', CAD: 'C$', CHF: 'Fr',
  HKD: 'HK$', SGD: 'S$', NZD: 'NZ$', KRW: '₩', INR: '₹', THB: '฿', MYR: 'RM',
  IDR: 'Rp', PHP: '₱', AED: 'د.إ', SAR: 'ر.س', VND: '₫', TWD: 'NT$',
}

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

async function loadRates(signal) {
  const response = await fetch('https://open.er-api.com/v6/latest/CNY', { signal })
  if (!response.ok) throw new Error('获取汇率失败')
  const data = await response.json()
  if (data.result !== 'success' || CURRENCIES.some(({ code }) => !Number.isFinite(data.rates?.[code]))) {
    throw new Error('汇率数据无效')
  }
  return data
}

function ExchangeRate() {
  const [amount, setAmount] = useState('')
  const [inputCurrency, setInputCurrency] = useState('CNY')
  const [visibleCurrencies, setVisibleCurrencies] = useState(getSavedCurrencies)
  const [rates, setRates] = useState(null)
  const [loading, setLoading] = useState(true)
  const [queryTime, setQueryTime] = useState('')
  const [error, setError] = useState('')

  const [requestId, setRequestId] = useState(0)

  const refreshRates = () => {
    setLoading(true)
    setError('')
    setRequestId(id => id + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    loadRates(signal).then(data => {
      if (signal.aborted) return
      setRates(data.rates)
      setQueryTime(data.time_last_update_utc || new Date().toLocaleString('zh-CN'))
    }).catch(() => {
      if (!signal.aborted) setError('获取汇率失败，请稍后重试')
    }).finally(() => {
      if (!signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [requestId])

  const numericAmount = Number(amount)
  const setCurrencyAmount = (currency, value) => {
    setInputCurrency(currency)
    setAmount(value)
  }
  const displayedAmount = (currency) => {
    if (amount === '' || !Number.isFinite(numericAmount)) return ''
    if (inputCurrency === currency) return amount
    if (currency === 'CNY') return (numericAmount / rates[inputCurrency]).toFixed(2)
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

  const currencies = [
    { code: 'CNY', name: '人民币' },
    ...CURRENCIES.filter(({ code }) => visibleCurrencies.includes(code)),
  ]

  return (
    <main className="tool">
      <ToolHeader title="汇率换算" caption="CURRENCY CONVERTER">
        <button className="btn primary" onClick={refreshRates} disabled={loading}>
          <Icon name="refresh" />{loading ? '刷新中…' : error ? '重试' : '刷新汇率'}
        </button>
      </ToolHeader>
      {loading && <p role="status" className="loading">加载汇率中…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {rates && (
        <>
          <div className="exchange-grid">
            <section className="panel currency-results" aria-label="金额换算">
              {currencies.map(({ code, name }) => (
                <label className="currency-row" key={code}>
                  <span className="currency-symbol" aria-hidden="true">{symbols[code]}</span>
                  <span className="currency-name"><strong>{code}</strong>{name}</span>
                  <span className="currency-amount">
                    <span className="currency-edit">
                      <input
                        type="number" min="0" step="any" inputMode="decimal"
                        value={displayedAmount(code)}
                        onChange={(event) => setCurrencyAmount(code, event.target.value)}
                        placeholder={code === 'CNY' ? '输入金额' : '换算结果'}
                        aria-label={`${code} ${name}金额`}
                      />
                      <Icon name="edit" />
                    </span>
                    {code === 'CNY' ? '人民币金额' : `1 CNY = ${rates[code].toFixed(4)} ${code}`}
                  </span>
                </label>
              ))}
              <p className="rate-note"><Icon name="info" />修改任意币种的金额，其他金额会同步换算。</p>
            </section>
            <section className="panel currency-options" aria-labelledby="currencies">
              <h2 id="currencies">显示币种<span>已选 {visibleCurrencies.length} / {CURRENCIES.length}</span></h2>
              <div className="currency-list">
                {CURRENCIES.map(({ code, name }) => (
                  <label key={code}>
                    <input type="checkbox" checked={visibleCurrencies.includes(code)}
                      onChange={() => toggleCurrency(code)} />
                    <strong>{code}</strong> {name}
                  </label>
                ))}
              </div>
            </section>
          </div>
          <footer className="tool-footer"><span><Icon name="clock" />汇率更新时间 {queryTime}</span></footer>
        </>
      )}
    </main>
  )
}

export default ExchangeRate
