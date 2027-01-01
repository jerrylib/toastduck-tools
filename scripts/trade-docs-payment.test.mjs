import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { PDFDocument, PDFName } from 'pdf-lib'
import { emptyOrder, sampleOrder } from '../src/lib/tradeDocs/model.js'
import { computeTotals } from '../src/lib/tradeDocs/calc.js'
import { validateOrder } from '../src/lib/tradeDocs/validate.js'
import { exportableOrder } from '../src/lib/tradeDocs/payment.js'
import { buildOrderZip, renderDocument } from '../src/lib/tradeDocs/pdf/generate.js'

const bankFields = ['bankName', 'accountName', 'bankAddress', 'accountNumber', 'swift']
const validate = (order) => validateOrder(order, computeTotals(order))
const invoice = (order) => renderDocument('pi', order, computeTotals(order))

for (const [method, choice, filename] of [
  ['Alipay', undefined, 'alipay.jpg'],
  ['Alipay', 'alipay2.jpg', 'alipay2.jpg'],
  ['WeChat', 'alipay2.jpg', 'wechat.png'],
]) {
  test(`${method} 的示例发票嵌入收款码，ZIP 只附 ${filename} 且不导出银行资料`, async () => {
    const order = sampleOrder()
    order.meta.paymentTerms = method
    order.meta.alipayQr = choice
    const pi = await invoice(order)
    const pdf = await PDFDocument.load(pi.bytes)
    assert.equal(pdf.getPageCount(), 1)
    const images = pdf.getPage(0).node.Resources().lookup(PDFName.of('XObject'))
    assert.equal(images.keys().length, 1)
    const zip = await JSZip.loadAsync(await buildOrderZip(order, [pi]))
    const folder = zip.folder(order.meta.orderNo)
    const files = folder.file(/\.(jpg|png)$/)
    assert.equal(files.length, 1)
    assert.equal(files[0].name, order.meta.orderNo + '/' + filename)
    const original = await readFile(new URL('../src/lib/tradeDocs/qr/' + filename, import.meta.url))
    assert.deepEqual(await files[0].async('nodebuffer'), original)
    const exported = JSON.parse(await folder.file('order-data.json').async('string'))
    for (const key of bankFields) {
      assert.ok(!(key in exported.exporter))
      assert.ok(order.exporter[key])
    }
    assert.equal(exported.exporter.companyName, order.exporter.companyName)
    assert.ok(validate(order).canGenerate)
  })
}

test('切换收款方式时仅扫码支付隐藏银行提示，T/T 保留原资料', () => {
  const order = emptyOrder()
  const bankWarnings = () => validate(order).warnings.filter(({ field }) => field.startsWith('exporter.'))
  for (const method of ['WeChat', 'Alipay']) {
    order.meta.paymentTerms = method
    assert.equal(bankWarnings().length, 0)
  }
  order.meta.paymentTerms = 'T/T'
  assert.equal(bankWarnings().length, 3)
  assert.equal(exportableOrder(order), order)
})

test('导入未知收款码时阻止生成，避免误用其他收款码', async () => {
  const order = sampleOrder()
  order.meta.paymentTerms = 'Alipay'
  order.meta.alipayQr = 'unknown.jpg'
  assert.equal(validate(order).canGenerate, false)
  await assert.rejects(invoice(order), /选择收款码/)
})
