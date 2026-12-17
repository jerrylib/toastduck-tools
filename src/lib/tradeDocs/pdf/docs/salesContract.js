import { createPdf, embedImage, INK, MUTED } from '../kit.js'
import { amountInWords } from '../../amountWords.js'
import { amount, fmtDate } from '../../format.js'
import {
  letterhead,
  partiesRow,
  partyLines,
  exporterLines,
  sectionHeading,
  kvList,
  clauseSection,
  packageText,
} from '../common.js'

export async function buildSalesContract(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'SALES CONTRACT'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)
  const currency = order.meta.currency
  const terms = order.terms || {}

  letterhead(doc, order, {
    title: 'SALES CONTRACT',
    meta: [
      ['Contract No.', order.meta.contractNo],
      ['Contract Date', fmtDate(order.meta.contractDate || order.meta.orderDate)],
      ['Order No.', order.meta.orderNo],
      ['Currency', currency],
      ['Incoterms', `${order.meta.tradeTerms} ${order.meta.incotermsVersion || ''}`.trim()],
    ],
  })

  partiesRow(doc, [
    { title: 'SELLER', lines: [order.exporter.companyName, ...exporterLines(order)] },
    { title: 'BUYER', lines: partyLines(order.importer) },
  ])

  sectionHeading(doc, 'GOODS AND PRICE', 55)
  doc.table({
    columns: [
      { label: 'No.', width: 24, align: 'center' },
      { label: 'Description of Goods', width: 300 },
      { label: 'Qty', width: 46, align: 'right' },
      { label: 'Unit', width: 34, align: 'center' },
      { label: `Unit Price (${currency})`, width: 52, align: 'right' },
      { label: `Amount (${currency})`, width: 59.28, align: 'right', bold: true },
    ],
    rows: totals.items.map((item, index) => [
      String(index + 1),
      [item.name, item.description, item.hsCode ? `HS Code: ${item.hsCode}` : ''].filter(Boolean).join('\n'),
      item.quantity,
      item.unit,
      amount(item.unitPrice),
      amount(item.lineTotal),
    ]),
  })

  doc.totals([
    { label: `TOTAL CONTRACT VALUE ${currency}`, value: amount(totals.contractTotal), bold: true, rule: true },
  ], { width: 260 })
  doc.paragraph(amountInWords(totals.contractTotal, currency), { size: 7.8, gap: 8 })

  sectionHeading(doc, 'DELIVERY & PAYMENT', 100)
  kvList(doc, [
    ['Delivery Terms', `${order.meta.tradeTerms} ${order.logistics.portOfLoading || ''} ${order.meta.incotermsVersion || ''}`.trim()],
    ['Delivery Date', fmtDate(order.meta.deliveryDate)],
    ['Port of Shipment', order.logistics.portOfLoading],
    ['Port of Destination', order.logistics.portOfDischarge],
    ['Payment Terms', order.meta.paymentTerms],
    ['Packing', packageText(totals.totalCartons, order.logistics.packageType)],
  ], { labelWidth: 120, size: 7.9 })

  sectionHeading(doc, 'TERMS AND CONDITIONS', 45)
  clauseSection(doc, [
    { title: 'Delivery Terms', text: `The Seller shall deliver the goods on ${order.meta.tradeTerms} ${order.logistics.portOfLoading || ''} basis under ${order.meta.incotermsVersion || 'Incoterms 2020'}. Risk and cost shall pass between the parties in accordance with the said Incoterms.` },
    { title: 'Packing', text: terms.packing },
    { title: 'Shipping Documents', text: terms.shippingDocs },
    { title: 'Quality', text: terms.quality },
    { title: 'Inspection', text: terms.inspection },
    { title: 'Force Majeure', text: terms.forceMajeure },
    { title: 'Dispute Resolution', text: terms.dispute },
    { title: 'Governing Law', text: terms.governingLaw },
  ])

  sectionHeading(doc, 'SIGNATURES', 90)
  doc.ensure(96)
  const lineY = doc.y - 44
  const columnWidth = 200
  const leftX = doc.margin + 10
  const rightX = doc.right - columnWidth - 10
  const parties = [
    { x: leftX, caption: 'THE SELLER', name: order.exporter.companyName },
    { x: rightX, caption: 'THE BUYER', name: order.importer.companyName },
  ]
  parties.forEach((party) => {
    doc.text(party.caption, party.x, lineY + 30, { size: 7.4, bold: true })
    doc.text(party.name, party.x, lineY + 17, { size: 8.1 })
    doc.hline(lineY, { x: party.x, width: columnWidth, color: INK, thickness: 0.8 })
    doc.text('Authorized Signature', party.x, lineY - 11, { size: 7, color: MUTED })
    doc.text('Date: ____________________', party.x, lineY - 27, { size: 7.4 })
  })
  doc.y = lineY - 42

  return doc.finish()
}
