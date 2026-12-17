import { createPdf, embedImage } from '../kit.js'
import { amount, fmtDate, volume, weight } from '../../format.js'
import {
  letterhead,
  partiesRow,
  partyLines,
  exporterLines,
  sectionHeading,
  kvList,
  signatureBlock,
  packageText,
} from '../common.js'

export async function buildPackingList(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'PACKING LIST'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)

  letterhead(doc, order, {
    title: 'PACKING LIST',
    meta: [
      ['Packing List No.', order.meta.packingListNo || order.meta.invoiceNo],
      ['Invoice No.', order.meta.invoiceNo],
      ['Date', fmtDate(order.meta.invoiceDate)],
      ['Order No.', order.meta.orderNo],
      ['Incoterms', `${order.meta.tradeTerms} ${order.meta.incotermsVersion || ''}`.trim()],
    ],
  })

  partiesRow(doc, [
    { title: 'EXPORTER / SELLER', lines: [order.exporter.companyName, ...exporterLines(order)] },
    { title: 'IMPORTER / BUYER', lines: partyLines(order.importer) },
  ])

  sectionHeading(doc, 'PACKING DETAILS', 55)
  const rows = totals.packages.length
    ? totals.packages.map((pkg) => [
      pkg.packageNo,
      pkg.description || '',
      pkg.sku || '',
      amount(pkg.quantity, 0),
      pkg.packageType || '',
      weight(pkg.netWeight),
      weight(pkg.grossWeight),
      pkg.dimensions || '',
      volume(pkg.cbm),
    ])
    : totals.items.map((item, index) => [
      String(index + 1),
      item.name,
      item.sku,
      amount(item.quantity, 0),
      order.logistics.packageType || '',
      weight(item.netWeight),
      '',
      '',
      '',
    ])

  doc.table({
    columns: [
      { label: 'Pkg No.', width: 48 },
      { label: 'Description of Goods', width: 147 },
      { label: 'SKU', width: 48 },
      { label: 'Qty', width: 32, align: 'right' },
      { label: 'Type', width: 42, align: 'center' },
      { label: 'Net Wt (KGS)', width: 44, align: 'right' },
      { label: 'Gross Wt (KGS)', width: 46, align: 'right' },
      { label: 'Dims (cm)', width: 66, align: 'center' },
      { label: 'CBM', width: 42.28, align: 'right', bold: true },
    ],
    rows,
  })

  doc.totals([
    {
      label: 'Total Packages',
      value: packageText(totals.totalCartons, order.logistics.packageType),
    },
    { label: 'Total Quantity', value: amount(totals.itemsQuantity, 0) },
    { label: 'Total Net Weight (KGS)', value: weight(totals.netWeight) },
    { label: 'Total Gross Weight (KGS)', value: weight(totals.grossWeight) },
    { label: 'Total Volume (CBM)', value: volume(totals.totalCbm), bold: true, rule: true },
  ], { width: 235 })

  if (order.logistics.shippingMarks) {
    sectionHeading(doc, 'SHIPPING MARKS', 55)
    doc.paragraph(order.logistics.shippingMarks, { size: 8, lineHeight: 11, gap: 10 })
  }

  sectionHeading(doc, 'HANDLING NOTES', 100)
  kvList(doc, [
    ['Package Type', order.logistics.packageType],
    ['Container No.', order.logistics.containerNo],
    ['Seal No.', order.logistics.sealNo],
    ['Shipping Method', order.logistics.method],
    ['Port of Loading', order.logistics.portOfLoading],
    ['Port of Discharge', order.logistics.portOfDischarge],
  ], { labelWidth: 110, size: 7.8 })

  signatureBlock(doc, {
    caption: `For and on behalf of ${order.exporter.companyName || 'the Seller'}`,
    name: order.settings?.authorizedSignatory || order.exporter.contactPerson,
    date: fmtDate(order.meta.invoiceDate),
  })

  return doc.finish()
}
