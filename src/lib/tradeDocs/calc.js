// 统一计算层：金额、重量、件数、体积全部由这里算，模板只负责画
import { num } from './format.js'

export const lineTotal = (item) => num(item.quantity) * num(item.unitPrice)
export const itemNetWeight = (item) => num(item.quantity) * num(item.netWeightPerUnit)

// CBM = 长 × 宽 × 高 × 件数 / 1,000,000（厘米制）
export const packageCbm = (pkg) =>
  (num(pkg.length) * num(pkg.width) * num(pkg.height) * (num(pkg.cartons) || 1)) / 1000000

export function computeTotals(order) {
  const items = (order.items || []).map((item) => ({
    ...item,
    lineTotal: lineTotal(item),
    netWeight: itemNetWeight(item),
  }))

  const packages = (order.packages || []).map((pkg) => ({
    ...pkg,
    cbm: packageCbm(pkg),
    dimensions:
      num(pkg.length) && num(pkg.width) && num(pkg.height)
        ? `${num(pkg.length)} x ${num(pkg.width)} x ${num(pkg.height)}`
        : '',
  }))

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const itemsQuantity = items.reduce((sum, item) => sum + num(item.quantity), 0)
  const itemsNetWeight = items.reduce((sum, item) => sum + item.netWeight, 0)

  const totalCartons = packages.reduce((sum, pkg) => sum + (num(pkg.cartons) || 0), 0)
  const packagesNetWeight = packages.reduce((sum, pkg) => sum + num(pkg.netWeight), 0)
  const packagesGrossWeight = packages.reduce((sum, pkg) => sum + num(pkg.grossWeight), 0)
  const totalCbm = packages.reduce((sum, pkg) => sum + pkg.cbm, 0)

  const freight = num(order.logistics?.freight)
  const insurance = num(order.logistics?.insurance)
  const freightIncluded = Boolean(order.logistics?.freightIncluded)
  const insuranceIncluded = Boolean(order.logistics?.insuranceIncluded)

  const invoiceTotal = subtotal + (freightIncluded ? freight : 0) + (insuranceIncluded ? insurance : 0)

  // 净重优先采用实际包装明细（装箱单口径），没有包装时退回商品理论净重
  const netWeight = packagesNetWeight > 0 ? packagesNetWeight : itemsNetWeight

  const packageQtyBySku = packages.reduce((map, pkg) => {
    const sku = String(pkg.sku || '').trim()
    if (!sku) return map
    map[sku] = (map[sku] || 0) + num(pkg.quantity)
    return map
  }, {})

  const itemQtyBySku = items.reduce((map, item) => {
    const sku = String(item.sku || '').trim()
    if (!sku) return map
    map[sku] = (map[sku] || 0) + num(item.quantity)
    return map
  }, {})

  return {
    items,
    packages,
    subtotal,
    itemsQuantity,
    itemsNetWeight,
    totalCartons,
    packagesNetWeight,
    packagesGrossWeight,
    totalCbm,
    netWeight,
    grossWeight: packagesGrossWeight,
    freight,
    insurance,
    freightIncluded,
    insuranceIncluded,
    invoiceTotal,
    contractTotal: subtotal,
    packageQtyBySku,
    itemQtyBySku,
  }
}
