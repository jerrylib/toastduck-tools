// 单证编排：六份 PDF 的生成、合并与按订单号打包
import { PDFDocument } from 'pdf-lib'
import JSZip from 'jszip'
import { orderFolderName } from '../model.js'
import { exportableOrder, paymentOptions, paymentQr, readQrImage } from '../payment.js'
import { buildProformaInvoice } from './docs/proformaInvoice.js'
import { buildCommercialInvoice } from './docs/commercialInvoice.js'
import { buildPackingList } from './docs/packingList.js'
import { buildSalesContract } from './docs/salesContract.js'
import { buildCertificateOfOrigin } from './docs/certificateOfOrigin.js'
import { buildShippingInstructions } from './docs/shippingInstructions.js'

export const DOC_DEFINITIONS = [
  { key: 'pi', label: 'Proforma Invoice', fileName: '01-Proforma-Invoice.pdf', build: buildProformaInvoice },
  { key: 'ci', label: 'Commercial Invoice', fileName: '02-Commercial-Invoice.pdf', build: buildCommercialInvoice },
  { key: 'pl', label: 'Packing List', fileName: '03-Packing-List.pdf', build: buildPackingList },
  { key: 'sc', label: 'Sales Contract', fileName: '04-Sales-Contract.pdf', build: buildSalesContract },
  { key: 'co', label: 'Certificate of Origin (Draft)', fileName: '05-Certificate-of-Origin-Draft.pdf', build: buildCertificateOfOrigin },
  { key: 'si', label: 'Shipping Instructions', fileName: '06-Shipping-Instructions.pdf', build: buildShippingInstructions },
]

export async function renderDocument(key, order, totals) {
  const definition = DOC_DEFINITIONS.find((doc) => doc.key === key)
  if (!definition) throw new Error(`未知单证类型：${key}`)
  const bytes = await definition.build(order, totals)
  return {
    key: definition.key,
    label: definition.label,
    fileName: definition.fileName,
    bytes,
  }
}

export async function renderAll(order, totals, onProgress) {
  const results = []
  for (const definition of DOC_DEFINITIONS) {
    if (onProgress) onProgress(definition.label)
    const bytes = await definition.build(order, totals)
    results.push({
      key: definition.key,
      label: definition.label,
      fileName: definition.fileName,
      bytes,
    })
  }
  return results
}

export async function mergeDocuments(docs) {
  const merged = await PDFDocument.create()
  for (const doc of docs) {
    const source = await PDFDocument.load(doc.bytes)
    const pages = await merged.copyPages(source, source.getPageIndices())
    pages.forEach((page) => merged.addPage(page))
  }
  return merged.save()
}

export async function buildOrderZip(order, docs) {
  const folder = orderFolderName(order)
  const zip = new JSZip()
  const orderFolder = zip.folder(folder)
  docs.forEach((doc) => {
    orderFolder.file(doc.fileName, doc.bytes)
  })
  if (paymentOptions(order.meta.paymentTerms).length) {
    const qr = paymentQr(order.meta)
    const bytes = await readQrImage(qr)
    orderFolder.file(qr.name, bytes)
  }
  zip.file(
    `${folder}/order-data.json`,
    JSON.stringify(exportableOrder(order), null, 2),
  )
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}
