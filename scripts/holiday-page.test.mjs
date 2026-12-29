import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('月历首次渲染直接展示已选国家内置的跨年假日，清空后不恢复默认值', async t => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom', optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { default: Page } = await vite.ssrLoadModule('/src/pages/HolidayCalendar.jsx')
  t.mock.method(Date, 'now', () => Date.parse('2026-11-30T16:05:00Z'))
  const storage = new Map([['toastduck.holidayCalendar', '["JP","US"]']])
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => storage.get(key) ?? null } })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  const html = renderToStaticMarkup(createElement(Page))
  assert.match(html, /2026-12-31 日本元旦 23:00–24:00/)
  assert.match(html, /2026-12-25 美国圣诞节 13:00–24:00/)
  assert.doesNotMatch(html, /英国圣诞节/)
  storage.set('toastduck.holidayCalendar', '["AE","TH","BD"]')
  const asia = renderToStaticMarkup(createElement(Page))
  assert.match(asia, /阿联酋国庆日 04:00–24:00/)
  assert.match(asia, /泰国宪法日 01:00–24:00/)
  assert.match(asia, /孟加拉国胜利日 02:00–24:00/)
  assert.doesNotMatch(asia, /正在加载假日/)
  storage.set('toastduck.holidayCalendar', '[]')
  const empty = renderToStaticMarkup(createElement(Page))
  assert.doesNotMatch(empty, /checked=|日本元旦/)
})
