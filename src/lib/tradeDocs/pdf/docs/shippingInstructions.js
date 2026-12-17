import { createPdf, embedImage } from '../kit.js'
import { fmtDate, volume, weight } from '../../format.js'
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

export async function buildShippingInstructions(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'SHIPPING INSTRUCTIONS'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)

  letterhead(doc, order, {
    title: 'SHIPPING INSTRUCTIONS',
    meta: [
      ['Booking No.', order.logistics.bookingNo],
      ['Date', fmtDate(order.meta.invoiceDate)],
      ['Order No.', order.meta.orderNo],
      ['B/L Type', order.logistics.blType],
      ['Freight Terms', order.logistics.freightTerms],
    ],
  })

  partiesRow(doc, [
    { title: 'SHIPPER', lines: [order.exporter.companyName, ...exporterLines(order)] },
    { title: 'CONSIGNEE', lines: consigneeLines(order) },
  ])

  partiesRow(doc, [
    { title: 'NOTIFY PARTY', lines: notifyLines(order) },
    { title: 'FORWARDING AGENT', lines: partyLines({ companyName: order.logistics.forwarder, address: '' }) },
  ])

  sectionHeading(doc, 'ROUTING AND VESSEL', 115)
  kvList(doc, [
    ['Vessel / Flight', order.logistics.vessel],
    ['Voyage No.', order.logistics.voyage],
    ['Port of Receipt', order.logistics.placeOfReceipt],
    ['Port of Loading', order.logistics.portOfLoading],
    ['Port of Discharge', order.logistics.portOfDischarge],
    ['Place of Delivery', order.logistics.placeOfDelivery],
    ['ETD', fmtDate(order.logistics.etd)],
    ['ETA', fmtDate(order.logistics.eta)],
  ], { labelWidth: 110, size: 7.8 })

  sectionHeading(doc, 'CARGO DETAILS', 55)
  doc.table({
    columns: [
      { label: 'Marks & Nos', width: 96 },
      { label: 'Packages', width: 60, align: 'right' },
      { label: 'Description of Goods', width: 250 },
      { label: 'Gross Wt (KGS)', width: 55, align: 'right' },
      { label: 'CBM', width: 54.28, align: 'right', bold: true },
    ],
    rows: totals.packages.length
      ? totals.packages.map((pkg) => [
        order.logistics.shippingMarks || 'N/M',
        packageText(pkg.cartons, pkg.packageType || order.logistics.packageType),
        `${pkg.description || ''}${pkg.sku ? ` (SKU ${pkg.sku})` : ''}`,
        weight(pkg.grossWeight),
        volume(pkg.cbm),
      ])
      : totals.items.map((item) => [
        order.logistics.shippingMarks || 'N/M',
        '',
        `${item.name}${item.sku ? ` (SKU ${item.sku})` : ''}`,
        '',
        '',
      ]),
  })

  doc.totals([
    { label: 'Total Packages', value: packageText(totals.totalCartons, order.logistics.packageType) },
    { label: 'Total Gross Weight (KGS)', value: weight(totals.grossWeight) },
    { label: 'Total Measurement (CBM)', value: volume(totals.totalCbm), bold: true, rule: true },
  ], { width: 230 })

  sectionHeading(doc, 'CONTAINER AND FREIGHT', 85)
  kvList(doc, [
    ['Container No.', order.logistics.containerNo],
    ['Seal No.', order.logistics.sealNo],
    ['Freight Terms', order.logistics.freightTerms],
    ['B/L Type', order.logistics.blType],
    ['Shipping Method', order.logistics.method],
  ], { labelWidth: 110, size: 7.8 })

  if (order.logistics.specialInstructions || order.logistics.shippingMarks) {
    sectionHeading(doc, 'SPECIAL INSTRUCTIONS', 60)
    if (order.logistics.shippingMarks) {
      doc.paragraph(`Shipping marks:\n${order.logistics.shippingMarks}`, { size: 7.8, lineHeight: 10.4, gap: 4 })
    }
    if (order.logistics.specialInstructions) {
      doc.paragraph(order.logistics.specialInstructions, { size: 7.8, lineHeight: 10.4, gap: 8 })
    }
  }

  signatureBlock(doc, {
    caption: `For and on behalf of ${order.exporter.companyName || 'the Shipper'}`,
    name: order.settings?.authorizedSignatory || order.exporter.contactPerson,
    date: fmtDate(order.meta.invoiceDate),
  })

  return doc.finish()
}
