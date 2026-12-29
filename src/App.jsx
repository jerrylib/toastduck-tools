import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import ExchangeRate from './pages/ExchangeRate'
import { Icon } from './components/ToolUI'
import './App.css'

// PDF 引擎体积较大，按需加载，避免拖慢首页
const TradeDocs = lazy(() => import('./pages/TradeDocs'))
const HolidayCalendar = lazy(() => import('./pages/HolidayCalendar'))

// Vite 的 base 形如 "/toastduck-tools/"，BrowserRouter 需要去掉结尾斜杠作为 basename
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

function App() {
  return (
    <BrowserRouter basename={basename}>
      <div className="site-header">
        <div className="site-bar">
          <div className="brand">
            <img src={`${import.meta.env.BASE_URL}duck.svg`} width="40" height="40" alt="" />
            ToastDuck
          </div>
          <nav className="app-tabs" aria-label="主导航">
            <NavLink to="/" end><Icon name="clock" />时区时间</NavLink>
            <NavLink to="/holiday-Calendar"><Icon name="calendar" />节假日历</NavLink>
            <NavLink to="/exchange-rate"><Icon name="exchange" />汇率换算</NavLink>
            <NavLink to="/trade-docs"><Icon name="file" />贸易单证</NavLink>
          </nav>
          <span className="site-label">外贸工具箱</span>
        </div>
      </div>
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
