// 单证模块回归检查：数据校验拦截 + 多商品分页
import { PDFDocument } from 'pdf-lib'
import JSZip from 'jszip'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { sampleOrder, emptyPackage, emptyItem, uid } from '../src/lib/tradeDocs/model.js'
import { computeTotals } from '../src/lib/tradeDocs/calc.js'
import { validateOrder } from '../src/lib/tradeDocs/validate.js'
import { buildOrderZip, renderAll } from '../src/lib/tradeDocs/pdf/generate.js'

const assert = (condition, message) => {
  if (!condition) throw new Error(`断言失败：${message}`)
  console.log(`  ✓ ${message}`)
}

console.log('1) 包装数量与商品数量不一致时应拦截')
const mismatch = sampleOrder()
mismatch.packages[0].quantity = '600'
const mismatchTotals = computeTotals(mismatch)
const mismatchValidation = validateOrder(mismatch, mismatchTotals)
assert(!mismatchValidation.canGenerate, '存在数量冲突时不能生成')
assert(
  mismatchValidation.errors.some((issue) => issue.message.includes('不一致')),
  '错误提示包含数量不一致说明',
)

console.log('2) 一对多商品 + 多页表格')
const bulk = sampleOrder()
const baseItem = sampleOrder().items[0]
const basePackage = sampleOrder().packages[0]
bulk.items = Array.from({ length: 24 }, (_, index) => ({
  ...emptyItem(),
  ...baseItem,
  id: `bulk-item-${index}`,
  sku: `TD-${3000 + index}`,
  name: `Bulk Test Product ${index + 1}`,
  quantity: '100',
  unitPrice: (1.5 + index).toFixed(2),
}))
bulk.packages = bulk.items.map((item, index) => ({
  ...emptyPackage(),
  ...basePackage,
  id: `bulk-pkg-${index}`,
  packageNo: `${index + 1}`,
  sku: item.sku,
  description: item.name,
  quantity: '100',
  cartons: '5',
  netWeight: '32',
  grossWeight: '36',
}))
bulk.meta.orderNo = 'Order-2026-BULK'
bulk.meta.invoiceNo = 'INV-2026-BULK'
bulk.meta.piNo = 'PI-2026-BULK'

const bulkTotals = computeTotals(bulk)
const bulkValidation = validateOrder(bulk, bulkTotals)
assert(bulkValidation.canGenerate, '多商品订单可以通过校验')
assert(bulkTotals.itemsQuantity === 2400, '商品数量汇总正确')

const docs = await renderAll(bulk, bulkTotals)
const commercial = docs.find((doc) => doc.key === 'ci')
const loaded = await PDFDocument.load(commercial.bytes)
assert(loaded.getPageCount() >= 2, `商业发票分页正常（${loaded.getPageCount()} 页）`)
await writeFile(path.join('samples', 'bulk-commercial-invoice.pdf'), commercial.bytes)
console.log('  ✓ 已输出 samples/bulk-commercial-invoice.pdf 供人工查看')

console.log('3) 带 Logo 与打包')
const withLogo = sampleOrder()
// 1px PNG，仅用于验证图片嵌入链路
withLogo.settings.logoDataUrl =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const logoDocs = await renderAll(withLogo, computeTotals(withLogo))
assert(logoDocs.every((doc) => doc.bytes.length > 1000), '带 Logo 的六份 PDF 均生成成功')

const zip = await JSZip.loadAsync(await buildOrderZip(withLogo, logoDocs))
const zipFiles = Object.keys(zip.files)
assert(zipFiles.includes('Order-2026-001/01-Proforma-Invoice.pdf'), 'ZIP 内含 01 形式发票')
assert(zipFiles.includes('Order-2026-001/06-Shipping-Instructions.pdf'), 'ZIP 内含 06 托运指示书')
assert(zipFiles.includes('Order-2026-001/order-data.json'), 'ZIP 内含订单 JSON 备份')

console.log('4) 单号唯一性')
assert(uid() !== uid(), '生成的临时 id 不重复')
console.log('全部检查通过')
