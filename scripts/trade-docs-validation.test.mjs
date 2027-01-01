import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyOrder, sampleOrder } from '../src/lib/tradeDocs/model.js'
import { computeTotals } from '../src/lib/tradeDocs/calc.js'
import { validateOrder } from '../src/lib/tradeDocs/validate.js'
import { renderAll } from '../src/lib/tradeDocs/pdf/generate.js'

test('物流与运输整节留空只提示警告，发票不加费用且可生成六份单证', async () => {
  const order = sampleOrder()
  order.logistics = emptyOrder().logistics
  assert.ok(Object.values(order.logistics).every((value) => value === '' || value === false))
  const totals = computeTotals(order)
  assert.equal(totals.invoiceTotal, totals.subtotal)
  const result = validateOrder(order, totals)
  assert.equal(result.canGenerate, true)
  for (const field of ['logistics.portOfLoading', 'logistics.portOfDischarge']) {
    assert.ok(result.warnings.some((issue) => issue.field === field))
  }
  const docs = await renderAll(order, totals)
  assert.equal(docs.length, 6)
  assert.ok(docs.every((doc) => doc.bytes.length > 0))
})

test('商品海关编码留空只警告对应行，不阻止生成六份单证', async () => {
  const order = sampleOrder()
  order.items[0].hsCode = ''
  const totals = computeTotals(order)
  const result = validateOrder(order, totals)
  assert.equal(result.canGenerate, true)
  const warnings = result.warnings.filter((issue) => issue.field.endsWith('.hsCode'))
  assert.deepEqual(warnings.map((issue) => issue.field), ['items.0.hsCode'])
  const docs = await renderAll(order, totals)
  assert.equal(docs.length, 6)
  assert.ok(docs.every((doc) => doc.bytes.length > 0))
})

test('进口商公司名称和地址留空时分别警告，仍可生成六份单证', async () => {
  const order = sampleOrder()
  order.delivery.consigneeSameAsBuyer = true
  order.delivery.notifySameAsConsignee = true
  order.importer.companyName = ''
  order.importer.address = '  '
  const totals = computeTotals(order)
  const result = validateOrder(order, totals)
  assert.equal(result.canGenerate, true)
  for (const field of ['importer.companyName', 'importer.address']) {
    assert.ok(result.warnings.some((issue) => issue.field === field))
  }
  const docs = await renderAll(order, totals)
  assert.equal(docs.length, 6)
  assert.ok(docs.every((doc) => doc.bytes.length > 0))
})
