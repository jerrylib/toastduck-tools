# 贸易单证自动生成（/trade-docs）

一次录入订单，生成六份英文单证：Proforma Invoice、Commercial Invoice、Packing List、Sales Contract、Certificate of Origin（草稿版）、Shipping Instructions。

全部在浏览器本地生成 PDF，不上传任何订单数据；页面部署在 GitHub Pages，无需后端。

## 目录

```
src/lib/tradeDocs/
  model.js          统一订单数据模型 + 默认条款 + 示例订单
  calc.js           金额、净重、毛重、件数、CBM 汇总
  validate.js       生成前校验（必填、交叉一致性、Incoterms 费用提示）
  format.js         金额/数量/重量/体积/日期格式化
  amountWords.js    金额转英文大写
  pdf/kit.js        A4 版面引擎：换行、表格分页、页脚、水印
  pdf/common.js     页眉、买卖双方区块、条款、签名等共用构件
  pdf/docs/*.js     六份单证各自的模板
  pdf/generate.js   生成、合并、按订单号打包
src/components/tradeDocs/
  FormControls.jsx  表单控件、折叠分区、复选框
  Editors.jsx       商品明细、包装明细编辑器
src/pages/TradeDocs.jsx   页面装配、自动保存、导入导出、预览
src/pages/TradeDocs.css   页面样式
scripts/gen-sample.mjs          生成示例订单的六份单证到 samples/
scripts/smoke-trade-docs.mjs    回归检查（校验拦截、分页、Logo、ZIP）
```

## 命令

```bash
npm run dev                                 # 本地开发
npm run build                               # 生产构建
node scripts/gen-sample.mjs                 # 生成 samples/Order-2026-001/ 示例单证
node scripts/smoke-trade-docs.mjs           # 跑回归检查
node --test scripts/trade-docs-*.test.mjs   # 检查编号联动与扫码支付
```

## 编号与收款

- 在 01 填写主编号，例如 `AB-0007`。订单、合同、形式发票、商业发票和装箱单分别添加 `Order-`、`SC-`、`PI-`、`INV-`、`PL-`，不自动添加日期。单独编辑的编号会停止联动，点击「恢复联动」即可重新跟随主编号。
- 选择 Alipay 后默认使用支付宝 1，可切换为支付宝 2。WeChat 使用微信收款码。请核对预览中的收款人。形式发票显示所选二维码和收款人，ZIP 附带原图，页面也可单独下载。
- 扫码支付时，02 隐藏银行字段，JSON 和 ZIP 不导出这些字段。当前订单在浏览器本地保留银行资料，切回 T/T 可继续使用。重新导入扫码支付的 JSON 时无法从中恢复银行资料。
- 三张原图来自 `https://images.toastduck.com/`，保存在 `src/lib/tradeDocs/qr/`，随应用构建。更换文件时需检查 `payment.js` 中的裁切范围，并核对生成的二维码。

## 数据流

1. 页面把全部录入内容存在一个 `order` 对象里（`normalizeOrder` 做结构兜底），自动保存到 `localStorage`。
2. `computeTotals(order)` 算出商品行金额、小计、净重、毛重、件数、CBM、发票总额；六份模板只读取这份结果，不各自重复计算。
3. `validateOrder(order, totals)` 出错误/警告。存在 error 时「生成六份 PDF」按钮禁用，不会静默产出错误单证。
4. 每个模板返回 PDF 字节流；`mergeDocuments` 用 pdf-lib 合并；`buildOrderZip` 用 JSZip 按 `订单号/01-...pdf` 结构打包，并附 `order-data.json`。

## 计算口径

- 行金额 = 数量 × 单价；商品小计 = 各行之和。
- 净重：优先取包装明细净重之和；没有包装时退回「数量 × 单件净重」。
- 毛重 = 包装毛重之和；件数 = 各包装件数之和。
- CBM = 长 × 宽 × 高 × 件数 ÷ 1,000,000（厘米制）。
- 运费、保险费单独录入，**默认不计入发票总额**；勾选「计入发票总额」后才累加，避免把 Incoterms 费用责任揉进货值。

## 单证要点

| 单证 | 版式要点 |
| --- | --- |
| Proforma Invoice | 编号/日期/有效期、买卖双方、Incoterms、商品表、Subtotal/Freight/Insurance/Total、金额大写、银行信息、签字 |
| Commercial Invoice | 发票号/日期、Exporter/Importer/Consignee/Notify、HS Code 与原产国列、Freight/Insurance 单独列示、毛净重、声明段落、签字 |
| Packing List | 只出现包装与重量：Pkg No.、描述、SKU、数量、包装类型、净/毛重、尺寸、CBM，不显示任何单价金额 |
| Sales Contract | 商品与金额、总金额大写、交货与付款、8 条可编辑标准条款、买卖双签栏（可跨页） |
| Certificate of Origin | 13 格 CO 版式（Exporter/Consignee/运输方式/唛头/品名/HS/数量/发票/声明/签发机构），页眉与整页带 **DRAFT** 水印 |
| Shipping Instructions | Shipper/Consignee/Notify/货代、航次与港口、货物表、箱号铅封、运费条款、提单类型、特殊要求 |

## 已知限制

- PDF 使用内置 Helvetica（WinAnsi），**中文等非拉丁字符会显示为 `?`**。校验面板会在录入中文时给出警告；正式单证请用英文填写。
- Certificate of Origin 只是申请资料草稿，页脚与页面均标注不作为官方证书；正式证书须由 CCPIT / 海关等机构签发。
- 本轮未实现：XLSX / DOCX 导出、客户资料库、商品资料库（需求第 6、7 节），已预留数据模型与导出入口，下一轮接。
- 模板参照通用英文单证格式，字段可扩展，但不是任何特定签发机构的官方表格。

## 浏览器行为

- 单份预览：点击「预览」，用浏览器自带 PDF 查看器打开生成的字节流。
- 单份下载：`订单号-01-Proforma-Invoice.pdf`。
- 合并 PDF：`订单号.pdf`；打包：`订单号.zip`（内含六份 PDF 与 `order-data.json`）。
