// 金额转英文大写，用于发票/合同的 SAY ... ONLY 栏
const ONES = [
  '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
  'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
  'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
]
const TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY']
const SCALE = ['', 'THOUSAND', 'MILLION', 'BILLION']

const under1000 = (n) => {
  const parts = []
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} HUNDRED`)
    n %= 100
    if (n) parts.push('AND')
  }
  if (n >= 20) {
    const t = TENS[Math.floor(n / 10)]
    const o = n % 10
    parts.push(o ? `${t}-${ONES[o]}` : t)
  } else if (n > 0) {
    parts.push(ONES[n])
  }
  return parts.join(' ')
}

const integerWords = (value) => {
  let n = Math.floor(Math.abs(value))
  if (n === 0) return 'ZERO'
  const groups = []
  let scaleIndex = 0
  while (n > 0) {
    const chunk = n % 1000
    if (chunk) {
      const words = under1000(chunk)
      groups.unshift(SCALE[scaleIndex] ? `${words} ${SCALE[scaleIndex]}` : words)
    }
    n = Math.floor(n / 1000)
    scaleIndex += 1
  }
  return groups.join(' ')
}

const CURRENCY_WORDS = {
  USD: 'US DOLLARS',
  EUR: 'EURO',
  GBP: 'POUNDS STERLING',
  CNY: 'RENMINBI YUAN',
  JPY: 'JAPANESE YEN',
  AUD: 'AUSTRALIAN DOLLARS',
  CAD: 'CANADIAN DOLLARS',
  HKD: 'HONG KONG DOLLARS',
}

/**
 * 1234.56 + USD -> "SAY US DOLLARS ONE THOUSAND TWO HUNDRED AND THIRTY-FOUR AND CENTS FIFTY-SIX ONLY"
 */
export function amountInWords(value, currency = 'USD') {
  const amount = Math.abs(Number(value) || 0)
  const totalCents = Math.round(amount * 100)
  const whole = Math.floor(totalCents / 100)
  const cents = totalCents % 100
  const currencyWord = CURRENCY_WORDS[currency] || currency
  const centsWord = cents ? ` AND CENTS ${under1000(cents)}` : ''
  return `SAY ${currencyWord} ${integerWords(whole)}${centsWord} ONLY`
}

export { CURRENCY_WORDS }
