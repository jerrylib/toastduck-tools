// 只允许选择随应用发布的收款码，导入订单不能指定外部图片地址。
// PDF 只显示原图中的白色收款卡片，包含二维码、留白和收款人。
const alipayCard = { left: 156, top: 420, width: 516, height: 570 }
const alipay = [
  { name: 'alipay.jpg', label: '支付宝 1', url: new URL('./qr/alipay.jpg', import.meta.url), card: alipayCard },
  { name: 'alipay2.jpg', label: '支付宝 2', url: new URL('./qr/alipay2.jpg', import.meta.url), card: alipayCard },
]
const wechat = [
  { name: 'wechat.png', label: '微信支付', url: new URL('./qr/wechat.png', import.meta.url),
    card: { left: 230, top: 312, width: 683, height: 688 } },
]

export function paymentOptions(method) {
  if (method === 'Alipay') return alipay
  if (method === 'WeChat') return wechat
  return []
}

export function paymentQr(meta) {
  const options = paymentOptions(meta.paymentTerms)
  if (meta.paymentTerms === 'Alipay' && meta.alipayQr) {
    return options.find((option) => option.name === meta.alipayQr)
  }
  return options[0]
}

export async function readQrImage(qr) {
  if (!qr) throw new Error('请在基本订单信息中选择收款码')
  // Node 下的样例生成和回归检查直接读取项目文件。
  if (qr.url.protocol === 'file:') {
    const bytes = await globalThis.process.getBuiltinModule('fs/promises').readFile(qr.url)
    return new Uint8Array(bytes)
  }
  const response = await fetch(qr.url)
  if (!response.ok) throw new Error(`${qr.label}收款码加载失败，请刷新后重试`)
  return new Uint8Array(await response.arrayBuffer())
}

export function exportableOrder(order) {
  if (!paymentOptions(order.meta.paymentTerms).length) return order
  const exporter = { ...order.exporter }
  for (const key of ['bankName', 'bankAddress', 'accountName', 'accountNumber', 'swift']) {
    delete exporter[key]
  }
  return { ...order, exporter }
}
