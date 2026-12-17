import { createPdf, embedImage } from '../kit.js'
import { amountInWords } from '../../amountWords.js'
import { amount, fmtDate, weight } from '../../format.js'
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
  packageText,
} from '../common.js'

export async function buildCommercialInvoice(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'COMMERCIAL INVOICE'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)
  const currency = order.meta.currency

  letterhead(doc, order, {
    title: 'COMMERCIAL INVOICE',
    meta: [
      ['Invoice No.', order.meta.invoiceNo],
      ['Invoice Date', fmtDate(order.meta.invoiceDate)],
      ['Order No.', order.meta.orderNo],
      ['PI No.', order.meta.piNo],
      ['Currency', currency],
      ['Incoterms', `${order.meta.tradeTerms} ${order.meta.incotermsVersion || ''}`.trim()],
    ],
  })

  partiesRow(doc, [
    { title: 'EXPORTER / SELLER', lines: [order.exporter.companyName, ...exporterLines(order)] },
    { title: 'IMPORTER / BUYER', lines: partyLines(order.importer) },
  ])

  partiesRow(doc, [
    { title: 'CONSIGNEE', lines: consigneeLines(order) },
    { title: 'NOTIFY PARTY', lines: notifyLines(order) },
  ])

  sectionHeading(doc, 'GOODS DESCRIPTION', 55)
  doc.table({
    columns: [
      { label: 'No.', width: 22, align: 'center' },
      { label: 'Description of Goods', width: 210 },
      { label: 'HS Code', width: 58, align: 'center' },
      { label: 'Origin', width: 46, align: 'center' },
      { label: 'Qty', width: 40, align: 'right' },
      { label: 'Unit', width: 28, align: 'center' },
      { label: `Unit Price (${currency})`, width: 50, align: 'right' },
      { label: `Amount (${currency})`, width: 61.28, align: 'right', bold: true },
    ],
    rows: totals.items.map((item, index) => [
      String(index + 1),
      [item.name, item.description].filter(Boolean).join('\n'),
      item.hsCode,
      item.originCountry,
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
  rows.push({ label: `TOTAL INVOICE VALUE ${currency}`, value: amount(totals.invoiceTotal), bold: true, rule: true })
  doc.totals(rows, { width: 250 })

  doc.paragraph(amountInWords(totals.invoiceTotal, currency), { size: 7.8, gap: 8 })

  sectionHeading(doc, 'SHIPMENT & WEIGHT', 92)
  kvList(doc, [
    ['Port of Loading', order.logistics.portOfLoading],
    ['Port of Discharge', order.logistics.portOfDischarge],
    ['Total Packages', packageText(totals.totalCartons, order.logistics.packageType)],
    ['Total Net Weight', totals.netWeight ? `${weight(totals.netWeight)} KGS` : ''],
    ['Total Gross Weight', totals.grossWeight ? `${weight(totals.grossWeight)} KGS` : ''],
  ], { labelWidth: 120, size: 7.9 })

  sectionHeading(doc, 'DECLARATION', 46)
  doc.ensure(34)
  doc.paragraph(
    `We hereby certify that this invoice is true and correct and shows the actual price of the goods described, that no other invoice has been or will be issued for these goods, and that the goods are wholly produced in ${order.meta.originCountry || 'China'} unless otherwise stated in the description above.`,
    { size: 7.8, lineHeight: 10.8, gap: 10 },
  )

  signatureBlock(doc, {
    caption: `For and on behalf of ${order.exporter.companyName || 'the Seller'}`,
    name: order.settings?.authorizedSignatory || order.exporter.contactPerson,
    date: fmtDate(order.meta.invoiceDate),
  })

  return doc.finish()
}
