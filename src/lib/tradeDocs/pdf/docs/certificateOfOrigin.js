import { createPdf, embedImage, MUTED, HAIR, ACCENT, SOFT } from '../kit.js'
import { amount, fmtDate } from '../../format.js'
import { letterhead, consigneeLines, notifyLines, packageText } from '../common.js'

// 在固定高度的框内绘制文本，不移动文档游标
function fillBox(doc, { x, yTop, width, height, label, lines = [], size = 7.8, lineGap = 1.4, bottomPad = 5 }) {
  doc.rect({ x, y: yTop - height, width, height, borderColor: HAIR })
  doc.text(label, x + 5, yTop - 9, { size: 6.4, bold: true, color: MUTED })
  let y = yTop - 20
  const bottom = yTop - height + bottomPad
  lines.filter(Boolean).forEach((line) => {
    doc.wrap(line, width - 10, size).forEach((row) => {
      if (y >= bottom) {
        doc.text(row, x + 5, y, { size })
        y -= size * lineGap
      }
    })
  })
  return yTop - height
}

export async function buildCertificateOfOrigin(order, totals) {
  const doc = await createPdf({ footerText: order.settings?.footerText })
  doc.continuation = 'CERTIFICATE OF ORIGIN (DRAFT)'
  doc.logoImage = await embedImage(doc.pdf, order.settings?.logoDataUrl)

  letterhead(doc, order, {
    title: 'CERTIFICATE OF ORIGIN',
    meta: [
      ['Form', order.settings?.coFormType || 'CO (General)'],
      ['Certificate No.', `DRAFT / ${order.meta.invoiceNo || 'N/A'}`],
      ['Invoice No.', order.meta.invoiceNo],
      ['Invoice Date', fmtDate(order.meta.invoiceDate)],
      ['Order No.', order.meta.orderNo],
    ],
  })

  const bannerY = doc.y
  doc.rect({ y: bannerY - 24, height: 24, color: SOFT, borderColor: ACCENT, borderWidth: 0.8 })
  doc.text(
    'DRAFT - APPLICATION DATA ONLY. THIS IS NOT AN OFFICIAL CERTIFICATE OF ORIGIN.',
    doc.margin + 8, bannerY - 15, { size: 7.6, bold: true, color: ACCENT },
  )
  let top = bannerY - 32

  const width = doc.contentWidth
  const gap = 6
  const half = (width - gap) / 2
  const logistics = order.logistics || {}

  top = fillBox(doc, {
    x: doc.margin, yTop: top, width, height: 58,
    label: '1. EXPORTER (NAME, ADDRESS AND COUNTRY)',
    lines: [order.exporter.companyName, order.exporter.address, order.exporter.taxId ? `Tax ID: ${order.exporter.taxId}` : ''],
  }) - gap

  top = fillBox(doc, {
    x: doc.margin, yTop: top, width, height: 58,
    label: '2. CONSIGNEE (NAME, ADDRESS AND COUNTRY)',
    lines: [consigneeLines(order)[0], consigneeLines(order)[1], notifyLines(order)[0] ? `Notify: ${notifyLines(order)[0]}` : ''],
  }) - gap

  const route = [
    logistics.method ? `By ${String(logistics.method).toLowerCase()}` : '',
    logistics.portOfLoading && `from ${logistics.portOfLoading}`,
    logistics.portOfDischarge && `to ${logistics.portOfDischarge}`,
  ].filter(Boolean).join(' ')
  const vessel = [
    logistics.vessel && `Vessel ${logistics.vessel}`,
    logistics.voyage && `Voyage ${logistics.voyage}`,
  ].filter(Boolean).join(' ')
  const transportLine = [route, vessel, logistics.etd && `ETD ${fmtDate(logistics.etd)}`].filter(Boolean).join(' | ')

  fillBox(doc, {
    x: doc.margin, yTop: top, width: half, height: 50,
    label: '3. MEANS OF TRANSPORT AND ROUTE',
    lines: [transportLine],
  })
  fillBox(doc, {
    x: doc.margin + half + gap, yTop: top, width: half, height: 50,
    label: '4. COUNTRY / REGION OF DESTINATION',
    lines: [order.meta.destinationCountry],
    size: 8.6,
  })
  top -= 50 + gap

  const marksWidth = 148
  const hsWidth = 118
  const descriptionWidth = width - marksWidth - hsWidth - gap * 2
  fillBox(doc, {
    x: doc.margin, yTop: top, width: marksWidth, height: 86,
    label: '5. MARKS AND NUMBERS',
    lines: [logistics.shippingMarks],
  })
  fillBox(doc, {
    x: doc.margin + marksWidth + gap, yTop: top, width: descriptionWidth, height: 86,
    label: '6. DESCRIPTION OF GOODS; NUMBER AND KIND OF PACKAGES',
    lines: [
      `TOTAL: ${packageText(totals.totalCartons, order.logistics.packageType)}`,
      ...totals.items.map((item) => `${item.name} - ${item.description}`),
    ],
    size: 7.4,
    lineGap: 1.35,
  })
  fillBox(doc, {
    x: doc.right - hsWidth, yTop: top, width: hsWidth, height: 86,
    label: '7. HS CODE',
    // 保留未填编码的商品位置，避免后续编码被提前显示。
    lines: totals.items.map((item) => String(item.hsCode ?? '').trim() || '-'),
    size: 8,
  })
  top -= 86 + gap

  fillBox(doc, {
    x: doc.margin, yTop: top, width: half, height: 38,
    label: '8. QUANTITY',
    lines: totals.items.map((item) => `${amount(item.quantity, 0)} ${item.unit}`),
    size: 8,
  })
  fillBox(doc, {
    x: doc.margin + half + gap, yTop: top, width: half, height: 38,
    label: '9. NUMBER AND DATE OF INVOICES',
    lines: [`${order.meta.invoiceNo}  /  ${fmtDate(order.meta.invoiceDate)}`],
    size: 8,
  })
  top -= 38 + gap

  fillBox(doc, {
    x: doc.margin, yTop: top, width: half, height: 30,
    label: '10. COUNTRY OF ORIGIN',
    lines: [order.meta.originCountry],
    size: 8.6,
  })
  fillBox(doc, {
    x: doc.margin + half + gap, yTop: top, width: half, height: 30,
    label: '11. TOTAL PACKAGES AND GROSS WEIGHT',
    lines: [`${packageText(totals.totalCartons, order.logistics.packageType)} / ${amount(totals.grossWeight)} KGS`],
    size: 8,
  })
  top -= 30 + gap

  // 12 / 13 两个声明框
  const declarationHeight = 114
  doc.ensure(declarationHeight + 40)
  if (top - declarationHeight < doc.bottom) {
    doc.addPage()
    top = doc.y
  }

  const declWidth = half
  const declX = doc.margin
  const declTop = top
  const declBottom = declTop - declarationHeight
  const certX = doc.margin + declWidth + gap

  doc.rect({ x: declX, y: declBottom, width: declWidth, height: declarationHeight, borderColor: HAIR })
  doc.text('12. DECLARATION BY THE EXPORTER', declX + 5, declTop - 9, { size: 6.4, bold: true, color: MUTED })
  const declarationText = `The undersigned hereby declares that the above details and statements are correct, that all the goods were produced in ${order.meta.originCountry || 'China'} and that they comply with the origin requirements specified for the goods exported to ${order.meta.destinationCountry || 'the destination country'}.`
  let declY = declTop - 20
  doc.wrap(declarationText, declWidth - 10, 7.2).forEach((line) => {
    if (declY > declBottom + 54) {
      doc.text(line, declX + 5, declY, { size: 7.2 })
      declY -= 10
    }
  })
  doc.text('Place and date:', declX + 5, declBottom + 38, { size: 7, color: MUTED })
  const placeAndDate = [logistics.portOfLoading, fmtDate(order.meta.invoiceDate)].filter(Boolean).join(', ')
  doc.text(placeAndDate, declX + 66, declBottom + 38, { size: 7.2 })
  doc.hline(declBottom + 26, { x: declX + 5, width: declWidth - 10 })
  doc.text('Signature and stamp of authorized signatory', declX + 5, declBottom + 14, { size: 6.4, color: MUTED })

  doc.rect({ x: certX, y: declBottom, width: half, height: declarationHeight, borderColor: HAIR })
  doc.text('13. CERTIFICATION', certX + 5, declTop - 9, { size: 6.4, bold: true, color: MUTED })
  const certText = 'To be completed by the competent authority. This draft must be submitted to the issuing authority together with supporting documents for official certification.'
  let certY = declTop - 20
  doc.wrap(certText, half - 10, 7.2).forEach((line) => {
    if (certY > declBottom + 68) {
      doc.text(line, certX + 5, certY, { size: 7.2 })
      certY -= 10
    }
  })
  let authorityY = declBottom + 62
  doc.wrap(order.settings?.issuingAuthority || 'Issuing Authority: __________________', half - 10, 6.8).slice(0, 2).forEach((line) => {
    doc.text(line, certX + 5, authorityY, { size: 6.8, width: half - 10 })
    authorityY -= 8.6
  })
  doc.text('Certified on: ____________________', certX + 5, declBottom + 30, { size: 7 })
  doc.hline(declBottom + 24, { x: certX + 5, width: half - 10 })
  doc.text('Authorized signature and stamp', certX + 5, declBottom + 13, { size: 6.4, color: MUTED })

  doc.y = declBottom - 14

  doc.paragraph(
    'Note: this document is generated as application data / reference layout only. A Certificate of Origin is valid only when reviewed, signed and stamped by the authorised issuing body (e.g. CCPIT or customs).',
    { size: 6.8, color: MUTED, lineHeight: 9 },
  )

  return doc.finish({ watermark: 'DRAFT' })
}
