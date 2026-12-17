# toastduck-tools

外贸小工具集合，部署在 GitHub Pages（生产环境 `base` 为 `/toastduck-tools/`）。

当前页面：

- `/` 时区时间：默认 8 国首都时间，可按国际区号或国家名自行增删，选择存在浏览器 localStorage（key `toastduck.worldClock`）
- `/exchange-rate` 汇率换算
- `/trade-docs` 贸易单证：一次录入生成六份英文单证 PDF，详见 [docs/trade-docs.md](docs/trade-docs.md)

## 开发

```bash
npm install
npm run dev
npm run build
```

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
