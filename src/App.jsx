import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import ExchangeRate from './pages/ExchangeRate'
import './App.css'

// PDF 引擎体积较大，按需加载，避免拖慢首页
const TradeDocs = lazy(() => import('./pages/TradeDocs'))
const HolidayCalendar = lazy(() => import('./pages/HolidayCalendar'))

// Vite 的 base 形如 "/toastduck-tools/"，BrowserRouter 需要去掉结尾斜杠作为 basename
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

function App() {
  return (
    <BrowserRouter basename={basename}>
      <nav className="app-tabs" aria-label="主导航">
        <NavLink to="/" end>时区时间</NavLink>
        <NavLink to="/holiday-Calendar">节假日历</NavLink>
        <NavLink to="/exchange-rate">汇率换算</NavLink>
        <NavLink to="/trade-docs">贸易单证</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/holiday-Calendar" element={<Suspense fallback={<p className="loading">加载中…</p>}><HolidayCalendar /></Suspense>} />
        <Route path="/exchange-rate" element={<ExchangeRate />} />
        <Route path="/trade-docs" element={<Suspense fallback={<p className="loading">加载中…</p>}><TradeDocs /></Suspense>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
