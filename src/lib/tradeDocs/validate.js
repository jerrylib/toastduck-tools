// 生成前的统一校验：缺数据就提示，不允许静默出错误单证
import { num } from './format.js'
import { exportableOrder, paymentOptions, paymentQr } from './payment.js'

const hasNonLatin = (value) => {
  for (const ch of String(value)) {
    const code = ch.codePointAt(0)
    if (code > 255 && code !== 9 && code !== 10) return true
  }
  return false
}

const has = (value) => String(value ?? '').trim().length > 0

const checkText = (issues, field, label, value, level = 'error') => {
  if (!has(value)) issues.push({ level, field, message: `缺少${label}` })
}

export function validateOrder(order, totals) {
  const issues = []
  const meta = order.meta || {}

  checkText(issues, 'meta.orderNo', '订单编号', meta.orderNo)
  checkText(issues, 'meta.piNo', '形式发票编号', meta.piNo)
  checkText(issues, 'meta.invoiceNo', '商业发票编号', meta.invoiceNo)
  checkText(issues, 'meta.orderDate', '订单日期', meta.orderDate)
  checkText(issues, 'meta.invoiceDate', '发票日期', meta.invoiceDate)
  checkText(issues, 'meta.currency', '交易币种', meta.currency)
  checkText(issues, 'meta.tradeTerms', '贸易术语', meta.tradeTerms)
  checkText(issues, 'meta.destinationCountry', '目的国家', meta.destinationCountry)
  checkText(issues, 'meta.contractNo', '合同编号', meta.contractNo, 'warn')

  checkText(issues, 'exporter.companyName', '出口商公司名称', order.exporter?.companyName)
  checkText(issues, 'exporter.address', '出口商地址', order.exporter?.address)
  if (paymentOptions(meta.paymentTerms).length) {
    if (!paymentQr(meta)) {
      issues.push({ level: 'error', field: 'meta.alipayQr', message: '请重新选择支付宝收款码' })
    }
  } else {
    checkText(issues, 'exporter.bankName', '收款银行名称', order.exporter?.bankName, 'warn')
    checkText(issues, 'exporter.accountNumber', '银行账号', order.exporter?.accountNumber, 'warn')
    checkText(issues, 'exporter.swift', 'SWIFT / BIC', order.exporter?.swift, 'warn')
  }

  checkText(issues, 'importer.companyName', '进口商公司名称', order.importer?.companyName, 'warn')
  checkText(issues, 'importer.address', '进口商地址', order.importer?.address, 'warn')

  const delivery = order.delivery || {}
  if (!delivery.consigneeSameAsBuyer) {
    checkText(issues, 'delivery.consigneeName', '收货人名称', delivery.consigneeName)
    checkText(issues, 'delivery.consigneeAddress', '收货人地址', delivery.consigneeAddress)
  }
  if (!delivery.notifySameAsConsignee) {
    checkText(issues, 'delivery.notifyName', '通知方名称', delivery.notifyName)
    checkText(issues, 'delivery.notifyAddress', '通知方地址', delivery.notifyAddress)
  }

  const items = order.items || []
  if (!items.length) issues.push({ level: 'error', field: 'items', message: '至少需要一条商品明细' })
  items.forEach((item, index) => {
    const prefix = `items.${index}`
    const label = `第 ${index + 1} 行商品`
    if (!has(item.name)) issues.push({ level: 'error', field: `${prefix}.name`, message: `${label}缺少商品名称` })
    if (!has(item.description)) issues.push({ level: 'warn', field: `${prefix}.description`, message: `${label}缺少商品描述，单证描述可能过于简略` })
    if (!has(item.hsCode)) issues.push({ level: 'warn', field: `${prefix}.hsCode`, message: `${label}缺少海关编码（HS Code）` })
    if (!has(item.originCountry)) issues.push({ level: 'error', field: `${prefix}.originCountry`, message: `${label}缺少原产国` })
    if (!has(item.unit)) issues.push({ level: 'error', field: `${prefix}.unit`, message: `${label}缺少计量单位` })
    if (num(item.quantity) <= 0) issues.push({ level: 'error', field: `${prefix}.quantity`, message: `${label}数量必须大于 0` })
    if (num(item.unitPrice) < 0) issues.push({ level: 'error', field: `${prefix}.unitPrice`, message: `${label}单价不能为负数` })
    if (num(item.unitPrice) === 0) issues.push({ level: 'warn', field: `${prefix}.unitPrice`, message: `${label}单价为 0，请确认是否为样品或赠品` })
    if (!has(item.sku)) issues.push({ level: 'warn', field: `${prefix}.sku`, message: `${label}缺少 SKU，装箱单与客户资料对照会变难` })
  })

  const packages = order.packages || []
  if (!packages.length) issues.push({ level: 'warn', field: 'packages', message: '没有包装明细，装箱单将只有商品信息' })
  packages.forEach((pkg, index) => {
    const prefix = `packages.${index}`
    const label = `第 ${index + 1} 行包装`
    if (!has(pkg.packageNo)) issues.push({ level: 'error', field: `${prefix}.packageNo`, message: `${label}缺少包装编号（Package No.）` })
    if (num(pkg.cartons) <= 0) issues.push({ level: 'error', field: `${prefix}.cartons`, message: `${label}件数必须大于 0` })
    if (num(pkg.quantity) <= 0) issues.push({ level: 'error', field: `${prefix}.quantity`, message: `${label}装箱数量必须大于 0` })
    if (num(pkg.netWeight) <= 0) issues.push({ level: 'error', field: `${prefix}.netWeight`, message: `${label}净重必须大于 0` })
    if (num(pkg.grossWeight) <= 0) issues.push({ level: 'error', field: `${prefix}.grossWeight`, message: `${label}毛重必须大于 0` })
    if (num(pkg.grossWeight) > 0 && num(pkg.netWeight) > num(pkg.grossWeight)) {
      issues.push({ level: 'error', field: `${prefix}.grossWeight`, message: `${label}毛重小于净重` })
    }
    if (!num(pkg.length) || !num(pkg.width) || !num(pkg.height)) {
      issues.push({ level: 'error', field: `${prefix}.length`, message: `${label}长宽高不完整，无法计算 CBM` })
    }
  })

  // 商业发票数量与装箱单数量一致
  Object.keys(totals.itemQtyBySku).forEach((sku) => {
    const itemQty = totals.itemQtyBySku[sku]
    const pkgQty = totals.packageQtyBySku[sku] || 0
    if (!pkgQty) {
      issues.push({ level: 'error', field: 'packages', message: `SKU ${sku} 没有对应包装明细，装箱单与发票数量会不一致` })
    } else if (Math.abs(itemQty - pkgQty) > 0.001) {
      issues.push({
        level: 'error',
        field: 'packages',
        message: `SKU ${sku} 商品数量 ${itemQty} 与包装合计 ${pkgQty} 不一致`,
      })
    }
  })

  const logistics = order.logistics || {}
  checkText(issues, 'logistics.portOfLoading', '起运港', logistics.portOfLoading, 'warn')
  checkText(issues, 'logistics.portOfDischarge', '卸货港', logistics.portOfDischarge, 'warn')
  checkText(issues, 'logistics.etd', '预计离港日期 ETD', logistics.etd, 'warn')
  checkText(issues, 'logistics.eta', '预计到达日期 ETA', logistics.eta, 'warn')
  checkText(issues, 'logistics.vessel', '船名 / 航班号', logistics.vessel, 'warn')
  checkText(issues, 'logistics.shippingMarks', '唛头 Shipping Marks', logistics.shippingMarks, 'warn')

  if (/^(CIF|CIP)$/.test(meta.tradeTerms) && num(logistics.insurance) <= 0) {
    issues.push({ level: 'warn', field: 'logistics.insurance', message: `${meta.tradeTerms} 由卖方投保，建议填写保险费` })
  }
  if (/^(EXW|FCA|FOB)$/.test(meta.tradeTerms) && (logistics.freightIncluded || logistics.insuranceIncluded)) {
    issues.push({
      level: 'warn',
      field: 'logistics.freightIncluded',
      message: `${meta.tradeTerms} 下运费/保险费通常不计入发票总额，请确认勾选是否合理`,
    })
  }
  if (meta.orderDate && meta.invoiceDate && meta.invoiceDate < meta.orderDate) {
    issues.push({ level: 'warn', field: 'meta.invoiceDate', message: '发票日期早于订单日期' })
  }
  if (logistics.etd && logistics.eta && logistics.eta < logistics.etd) {
    issues.push({ level: 'warn', field: 'logistics.eta', message: 'ETA 早于 ETD' })
  }

  // PDF 使用 Helvetica，非拉丁字符无法正常渲染
  const textValues = [
    exportableOrder(order).exporter, order.importer, order.delivery, order.logistics,
    ...items, ...packages,
  ].flatMap((group) => Object.values(group || {}))
  const nonLatin = textValues.some((value) => typeof value === 'string' && hasNonLatin(value))
  if (nonLatin) {
    issues.push({
      level: 'warn',
      field: 'settings.nonLatin',
      message: '检测到中文等非拉丁字符，当前 PDF 字体为 Helvetica，这些字符会显示为 ?，建议改用英文录入',
    })
  }

  const errors = issues.filter((issue) => issue.level === 'error')
  const warnings = issues.filter((issue) => issue.level === 'warn')
  return { issues, errors, warnings, canGenerate: errors.length === 0 }
}
