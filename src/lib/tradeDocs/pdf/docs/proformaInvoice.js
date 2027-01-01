import { clip, endPath, popGraphicsState, pushGraphicsState, rectangle } from 'pdf-lib'
import { createPdf, embedImage } from '../kit.js'
import { amountInWords } from '../../amountWords.js'
import { amount, fmtDate } from '../../format.js'
import { paymentOptions, paymentQr, readQrImage } from '../../payment.js'
import {
  letterhead,
  partiesRow,
  partyLines,
  exporterLines,
  consigneeLines,
  notifyLines,
  sectionHeading,
  kvList,
  signatureBlock,
  vesselLine,
} from '../common.js'

export async function buildProformaInvoice(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'PROFORMA INVOICE'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)
  const currency = order.meta.currency

  letterhead(doc, order, {
    title: 'PROFORMA INVOICE',
    meta: [
      ['PI No.', order.meta.piNo],
      ['Date', fmtDate(order.meta.orderDate)],
      ['Validity', fmtDate(order.meta.piValidityDate)],
      ['Order No.', order.meta.orderNo],
      ['Currency', currency],
      ['Payment', order.meta.paymentTerms],
    ],
  })

  partiesRow(doc, [
    { title: 'EXPORTER / SELLER', lines: [order.exporter.companyName, ...exporterLines(order)] },
    { title: 'BUYER / IMPORTER', lines: partyLines(order.importer) },
  ])

  if (!order.delivery.consigneeSameAsBuyer || !order.delivery.notifySameAsConsignee) {
    partiesRow(doc, [
      { title: 'CONSIGNEE', lines: consigneeLines(order) },
      { title: 'NOTIFY PARTY', lines: notifyLines(order) },
    ])
  }

  sectionHeading(doc, 'TRADE TERMS', 80)
  kvList(doc, [
    ['Incoterms', `${order.meta.tradeTerms} ${order.meta.incotermsVersion || ''}`.trim()],
    ['Payment Terms', order.meta.paymentTerms],
    ['Port of Loading', order.logistics.portOfLoading],
    ['Port of Discharge', order.logistics.portOfDischarge],
    ['Shipment', vesselLine(order)],
  ], { labelWidth: 105, size: 7.8 })

  sectionHeading(doc, 'GOODS DESCRIPTION', 55)
  doc.table({
    columns: [
      { label: 'No.', width: 24, align: 'center' },
      { label: 'Description of Goods', width: 252 },
      { label: 'HS Code', width: 62, align: 'center' },
      { label: 'Qty', width: 44, align: 'right' },
      { label: 'Unit', width: 30, align: 'center' },
      { label: `Unit Price (${currency})`, width: 52, align: 'right' },
      { label: `Amount (${currency})`, width: 51.28, align: 'right', bold: true },
    ],
    rows: totals.items.map((item, index) => [
      String(index + 1),
      [item.name, item.description, item.brand ? `Brand: ${item.brand}` : ''].filter(Boolean).join('\n'),
      item.hsCode,
      item.quantity,
      item.unit,
      amount(item.unitPrice),
      amount(item.lineTotal),
    ]),
  })

  const rows = [{ label: 'Goods Subtotal', value: amount(totals.subtotal) }]
  if (totals.freight > 0) {
    rows.push({
      label: totals.freightIncluded ? 'Freight (included in total)' : 'Freight (for reference, excluded)',
      value: amount(totals.freight),
    })
  }
  if (totals.insurance > 0) {
    rows.push({
      label: totals.insuranceIncluded ? 'Insurance (included in total)' : 'Insurance (for reference, excluded)',
      value: amount(totals.insurance),
    })
  }
  rows.push({ label: `TOTAL ${currency}`, value: amount(totals.invoiceTotal), bold: true, rule: true })
  doc.totals(rows)

  doc.paragraph(amountInWords(totals.invoiceTotal, currency), { size: 7.8, color: undefined, width: doc.contentWidth, gap: 10 })

  if (paymentOptions(order.meta.paymentTerms).length) {
    const qr = paymentQr(order.meta)
    const bytes = await readQrImage(qr)
    const image = await (qr.name.endsWith('.png') ? doc.pdf.embedPng(bytes) : doc.pdf.embedJpg(bytes))
    const { card } = qr
    const height = 150
    const scale = height / card.height
    sectionHeading(doc, `SCAN TO PAY WITH ${order.meta.paymentTerms.toUpperCase()}`, height)
    // PDF 坐标从左下角起算。通过裁切路径保留原图分辨率。
    doc.page.pushOperators(pushGraphicsState(), rectangle(doc.margin, doc.y - height, card.width * scale, height), clip(), endPath())
    doc.page.drawImage(image, {
      x: doc.margin - card.left * scale,
      y: doc.y - (image.height - card.top) * scale,
      ...image.scale(scale),
    })
    doc.page.pushOperators(popGraphicsState())
    // 签字栏与收款码底部对齐，左右分栏，避免签字单独换页。
    doc.y -= height - 76
  } else if (order.exporter.bankName || order.exporter.accountNumber) {
    sectionHeading(doc, 'BANK DETAILS', 85)
    kvList(doc, [
      ['Beneficiary', order.exporter.accountName || order.exporter.companyName],
      ['Bank Name', order.exporter.bankName],
      ['Bank Address', order.exporter.bankAddress],
      ['Account No.', order.exporter.accountNumber],
      ['SWIFT / BIC', order.exporter.swift],
    ], { labelWidth: 100, size: 7.8 })
  }

  signatureBlock(doc, {
    caption: `For and on behalf of ${order.exporter.companyName || 'the Seller'}`,
    name: order.settings?.authorizedSignatory || order.exporter.contactPerson,
    date: fmtDate(order.meta.orderDate),
  })

  return doc.finish()
}
