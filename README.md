# toastduck-tools

外贸小工具集合，部署在 GitHub Pages（生产环境 `base` 为 `/toastduck-tools/`）。

当前页面：

- `/` 时区时间：默认 8 国首都时间，可按国际区号或国家名自行增删，选择存在浏览器 localStorage（key `toastduck.worldClock`）
- `/holiday-Calendar` 节假日历支持多选国家和地区，默认勾选中国、日本、美国和英国，选择保存在浏览器 localStorage 的 `toastduck.holidayCalendar`。
- `/exchange-rate` 汇率换算
- `/trade-docs` 贸易单证：一次录入生成六份英文单证 PDF，详见 [docs/trade-docs.md](docs/trade-docs.md)

## 开发

```bash
npm install
npm run dev
npm run build
node --test scripts/holiday-calendar.test.mjs scripts/holiday-page.test.mjs
```

## 节假日历

日历按照首都所在时区计算每个公共假日和补休的起止时间，再按北京时间分日展示。点击日期可以查看完整时段。常规周末和仅适用于部分地区的假期不单独列出。

中国内置 2024–2026 年国务院办公厅公布的放假区间。日本、美国、英国、法国、德国内置 2024–2030 年的常规全国假日规则。美国采用联邦假日，英国采用各地共有的银行假日。其他年份及国家按需读取 [holiday-cn](https://github.com/NateScarlet/holiday-cn) 或 [Nager.Date](https://date.nager.at/)。覆盖范围及补休日期取决于数据源，临时调整以当地公告为准。

阿联酋、泰国、孟加拉国使用本地数据，可直接在常用区勾选。2024–2027 年收录固定假日和部分年度浮动假期，其他年份仅展示按常规日期推算的固定假日及预计补休。标有「预计」的日期未经逐年官方核对，观月、连休和调休安排可能变化。年度表维护在 `src/lib/regionalHolidays.js`。

## 模板说明

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.


Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
"# toastduck-tools" 
