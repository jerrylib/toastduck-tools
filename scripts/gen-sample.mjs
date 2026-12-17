// 生成示例单证，用于本地验收：node scripts/gen-sample.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { sampleOrder } from '../src/lib/tradeDocs/model.js'
import { computeTotals } from '../src/lib/tradeDocs/calc.js'
import { validateOrder } from '../src/lib/tradeDocs/validate.js'
import { renderAll, mergeDocuments, buildOrderZip } from '../src/lib/tradeDocs/pdf/generate.js'

const order = sampleOrder()
const totals = computeTotals(order)
const validation = validateOrder(order, totals)

console.log('订单:', order.meta.orderNo)
console.log('商品金额小计:', totals.subtotal.toFixed(2), order.meta.currency)
console.log('发票总额:', totals.invoiceTotal.toFixed(2))
console.log('包装件数:', totals.totalCartons, '| 净重:', totals.netWeight, '| 毛重:', totals.grossWeight, '| CBM:', totals.totalCbm.toFixed(3))
console.log('校验错误:', validation.errors.length, '| 警告:', validation.warnings.length)
validation.issues.forEach((issue) => console.log(`  [${issue.level}] ${issue.message}`))

const docs = await renderAll(order, totals)
const root = path.resolve('samples')
const folder = path.join(root, order.meta.orderNo)
await mkdir(folder, { recursive: true })

for (const doc of docs) {
  await writeFile(path.join(folder, doc.fileName), doc.bytes)
}

const merged = await mergeDocuments(docs)
await writeFile(path.join(folder, `${order.meta.orderNo}.pdf`), merged)

const zip = await buildOrderZip(order, docs)
await writeFile(path.join(root, `${order.meta.orderNo}.zip`), zip)
await writeFile(path.join(folder, 'order-data.json'), JSON.stringify(order, null, 2))

console.log('已生成:', docs.map((doc) => doc.fileName).join(', '))
