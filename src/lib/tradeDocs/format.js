// 数值与格式工具：所有单证共用同一套格式化规则，避免各模板各写一份
export const num = (value) => {
  const n = typeof value === 'number' ? value : parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

const group = (n, dp) =>
  n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })

// 金额：USD 1,234.56
export const money = (value, currency = 'USD', dp = 2) => `${currency} ${group(num(value), dp)}`

// 数量：最多 3 位小数，去掉无意义的尾零
export const qty = (value) => {
  const n = num(value)
  if (!n) return '0'
  return n.toLocaleString('en-US', { maximumFractionDigits: 3 })
}

export const weight = (value, dp = 2) => group(num(value), dp)

// 表格里用的纯数字金额，币种放在表头
export const amount = (value, dp = 2) => group(num(value), dp)

export const volume = (value, dp = 3) => group(num(value), dp)

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

// 2026-11-12 -> 12 Nov 2026
export const fmtDate = (iso) => {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso))
  if (!m) return String(iso)
  const month = MONTHS[Number(m[2]) - 1]
  return month ? `${m[3]} ${month} ${m[1]}` : String(iso)
}

export const fmtDateUpper = (iso) => fmtDate(iso).toUpperCase()

// 页面上的紧凑日期：2026-11-12 原样显示
export const todayISO = () => {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
