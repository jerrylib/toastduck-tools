import { createPdf, embedImage } from '../kit.js'
import { amountInWords } from '../../amountWords.js'
import { amount, fmtDate } from '../../format.js'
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

  if (order.exporter.bankName || order.exporter.accountNumber) {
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
