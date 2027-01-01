import assert from 'node:assert/strict'
import test from 'node:test'
import {
  emptyOrder, normalizeOrder, sampleOrder, setBaseNo, setDocumentNo,
} from '../src/lib/tradeDocs/model.js'

const expected = {
  orderNo: 'Order-AB-0007',
  contractNo: 'SC-AB-0007',
  piNo: 'PI-AB-0007',
  invoiceNo: 'INV-AB-0007',
  packingListNo: 'PL-AB-0007',
}

test('主编号联动五个编号，保留前导零，清空后不留下前缀', () => {
  const initial = emptyOrder().meta
  const meta = setBaseNo(initial, 'AB-0007')
  assert.deepEqual(meta, { ...initial, baseNo: 'AB-0007', ...expected })
  assert.equal(setBaseNo(meta, ' 0001 ').invoiceNo, 'INV-0001')
  assert.deepEqual(setBaseNo(meta, ''), initial)
})

test('手动编号跨保存与导入保持独立，恢复后跟随主编号', () => {
  const order = sampleOrder()
  order.meta = setDocumentNo(order.meta, 'invoiceNo', 'INV-0002')
  order.meta = setBaseNo(order.meta, '0002')
  const saved = normalizeOrder(JSON.parse(JSON.stringify(order)))
  const edited = setBaseNo(saved.meta, '0003')
  assert.equal(edited.invoiceNo, 'INV-0002')
  assert.equal(edited.piNo, 'PI-0003')
  const restored = setDocumentNo(edited, 'invoiceNo')
  assert.equal(restored.invoiceNo, 'INV-0003')
  assert.equal(setBaseNo(restored, '0004').invoiceNo, 'INV-0004')
})

test('旧版 JSON 保留已有编号，标准编号可继续联动', () => {
  const legacy = normalizeOrder({ meta: { ...expected, contractNo: 'CUSTOM' } })
  assert.equal(legacy.meta.baseNo, 'AB-0007')
  assert.equal(legacy.meta.contractNo, 'CUSTOM')
  const next = setBaseNo(legacy.meta, '0009')
  assert.equal(next.contractNo, 'CUSTOM')
  assert.equal(next.orderNo, 'Order-0009')
  const partial = normalizeOrder({ meta: { orderNo: 'SPECIAL' } })
  assert.equal(partial.meta.baseNo, '')
  assert.equal(setBaseNo(partial.meta, '0009').orderNo, 'SPECIAL')
  assert.equal(setBaseNo(partial.meta, '0009').packingListNo, 'PL-0009')
})
