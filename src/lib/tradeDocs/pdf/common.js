// 六份单证共用的版式构件：页眉、买卖双方区块、条款、签名
import { fmtDate, money, qty, weight, volume } from '../format.js'
import { INK, MUTED, HAIR } from './kit.js'

export const exporterLines = (order) => {
  const party = order.exporter || {}
  const lines = []
  if (party.address) lines.push(party.address)
  if (party.contactPerson) lines.push(`Attn: ${party.contactPerson}`)
  const contact = [
    party.telephone && `Tel: ${party.telephone}`,
    party.email && `Email: ${party.email}`,
  ].filter(Boolean).join('   ')
  if (contact) lines.push(contact)
  if (party.taxId) lines.push(`Tax ID: ${party.taxId}`)
  return lines
}

export const partyLines = (party = {}) => {
  const lines = []
  if (party.companyName) lines.push(party.companyName)
  if (party.address) lines.push(party.address)
  if (party.contactPerson) lines.push(`Attn: ${party.contactPerson}`)
  const contact = [
    party.telephone && `Tel: ${party.telephone}`,
    party.email && `Email: ${party.email}`,
  ].filter(Boolean).join('   ')
  if (contact) lines.push(contact)
  if (party.taxId) lines.push(`Tax ID: ${party.taxId}`)
  return lines
}

// 包装件数的英文表述：167 Cartons
export const packageText = (count, type = 'Carton') => {
  const n = Number(count) || 0
  if (!n) return ''
  const word = String(type || 'package')
  const plural = /s$/.test(word) ? word : `${word}s`
  return `${n.toLocaleString('en-US')} ${plural}`
}

export const consigneeOf = (order) => {
  const delivery = order.delivery || {}
  if (delivery.consigneeSameAsBuyer) {
    return { name: order.importer?.companyName, address: order.importer?.address }
  }
  return { name: delivery.consigneeName, address: delivery.consigneeAddress }
}

export const notifyOf = (order) => {
  const delivery = order.delivery || {}
  if (delivery.notifySameAsConsignee) return consigneeOf(order)
  return { name: delivery.notifyName, address: delivery.notifyAddress }
}

export const consigneeLines = (order) => {
  const data = consigneeOf(order)
  return [data.name, data.address].filter(Boolean)
}

export const notifyLines = (order) => {
  const data = notifyOf(order)
  return [data.name, data.address].filter(Boolean)
}

// 页眉：Logo + 出口商信息 + 单证标题 + 右上角编号/日期
export function letterhead(doc, order, { title, meta = [] }) {
  const top = doc.height - doc.margin
  const exporter = order.exporter || {}
  const logo = doc.logoImage
  let textX = doc.margin

  if (logo) {
    const scale = Math.min(110 / logo.width, 34 / logo.height, 1)
    const logoWidth = logo.width * scale
    const logoHeight = logo.height * scale
    doc.page.drawImage(logo, { x: doc.margin, y: top - logoHeight, width: logoWidth, height: logoHeight })
    textX = doc.margin + logoWidth + 12
  }

  const nameWidth = doc.right - 270 - textX
  const company = exporter.companyName || 'EXPORTER'
  const nameSize = Math.max(10, Math.min(12, nameWidth / doc.measure(company, 1, true)))
  let headerY = top - 12
  for (const line of doc.wrap(company, nameWidth, nameSize, true)) {
    doc.text(line, textX, headerY, { size: nameSize, bold: true })
    headerY -= nameSize + 1
  }
  const contact = [
    exporter.telephone && `TEL ${exporter.telephone}`,
    exporter.email,
  ].filter(Boolean).join('   ')
  if (contact) {
    for (const line of doc.wrap(contact, nameWidth, 7.4)) {
      doc.text(line, textX, headerY, { size: 7.4, color: MUTED })
      headerY -= 10
    }
  }

  doc.text(title, doc.right - 260, top - 16, { size: 16.5, bold: true, align: 'right', width: 260 })

  let metaY = top - 31
  meta.forEach(([label, value]) => {
    if (!value) return
    doc.text(label, doc.right - 260, metaY, { size: 7.3, color: MUTED })
    doc.text(value, doc.right - 150, metaY, { size: 7.7, bold: true, align: 'right', width: 150 })
    metaY -= 9.4
  })

  const bandBottom = Math.min(top - 42, metaY - 2, headerY)
  doc.hline(bandBottom)
  doc.y = bandBottom - 14
  return doc.y
}

export function partyBlock(doc, { x, width, title, lines = [], topY = doc.y }) {
  let y = topY
  doc.text(title, x, y - 7, { size: 7.2, bold: true, color: MUTED })
  y -= 15
  lines.filter(Boolean).forEach((line) => {
    doc.wrap(line, width, 8.1).forEach((row) => {
      doc.text(row, x, y - 8.1, { size: 8.1 })
      y -= 10.4
    })
  })
  return y
}

export function partiesRow(doc, blocks) {
  const columns = Math.min(blocks.length, 2)
  const gap = 22
  const columnWidth = (doc.contentWidth - gap * (columns - 1)) / columns
  const estimate = Math.max(...blocks.map((block) => 15 + block.lines.length * 10.4))
  doc.ensure(estimate + 6)
  const top = doc.y
  let lowest = top
  blocks.forEach((block, index) => {
    const x = doc.margin + index * (columnWidth + gap)
    lowest = Math.min(lowest, partyBlock(doc, { x, width: columnWidth, title: block.title, lines: block.lines, topY: top }))
  })
  doc.y = lowest - 4
}

export function sectionHeading(doc, label, blockHeight = 0) {
  doc.ensure(20 + blockHeight)
  doc.text(label, doc.margin, doc.y - 7, { size: 7.4, bold: true, color: MUTED })
  doc.y -= 13
}

export function kvList(doc, pairs, { heading, x = doc.margin, width = doc.contentWidth, labelWidth = 140, size = 8.1, gap = 5.5 } = {}) {
  const rows = pairs
    .filter(([label, value]) => label && String(value ?? '').trim())
    .map(([label, value]) => ({
      label,
      lines: doc.wrap(value, Math.max(60, width - labelWidth), size),
    }))

  if (!rows.length) return
  // 整块放不下就整块换页，避免只剩一行落到下一页
  const blockHeight = rows.reduce((sum, row) => sum + row.lines.length * size * 1.35 + gap, 0)
  if (heading) sectionHeading(doc, heading, blockHeight)
  if (doc.y - blockHeight < doc.bottom) doc.addPage()

  rows.forEach((row) => {
    let lineY = doc.y - size
    row.lines.forEach((line) => {
      doc.text(line, x + labelWidth, lineY, { size, width: width - labelWidth })
      lineY -= size * 1.35
    })
    doc.text(row.label, x, doc.y - size, { size, color: MUTED })
    doc.y -= row.lines.length * size * 1.35 + gap
  })
}

export function signatureBlock(doc, { caption, name, date, width = 230, x = doc.right - width }) {
  doc.ensure(72)
  const lineY = doc.y - 34
  if (caption) doc.text(caption, x, lineY + 8, { size: 7.6, color: MUTED })
  doc.hline(lineY, { x, width, color: INK, thickness: 0.8 })
  doc.text('Authorized Signature', x, lineY - 10, { size: 7, color: MUTED })
  if (name) doc.text(name, x, lineY - 22, { size: 8.2, bold: true })
  if (date) doc.text(`Date: ${date}`, x, lineY - 33, { size: 7.4, color: MUTED })
  doc.y = lineY - 42
}

export function clauseSection(doc, clauses) {
  clauses.forEach((clause, index) => {
    if (!clause?.text) return
    doc.ensure(26)
    doc.text(`${index + 1}. ${clause.title}`, doc.margin, doc.y - 8, { size: 8, bold: true })
    doc.y -= 12
    doc.paragraph(clause.text, { size: 7.7, lineHeight: 10.2, width: doc.contentWidth - 14, x: doc.margin + 14, gap: 4 })
  })
}

export const moneyText = (value, order) => money(value, order.meta?.currency)

export const docNameNumbers = (order) => ({
  invoiceNo: order.meta?.invoiceNo || '',
  invoiceDate: fmtDate(order.meta?.invoiceDate),
  piNo: order.meta?.piNo || '',
  piDate: fmtDate(order.meta?.orderDate),
  orderNo: order.meta?.orderNo || '',
})

export const qtyText = qty
export const weightText = weight
export const volumeText = volume
export const dateText = fmtDate

export const shippingPortsLine = (order) => {
  const logistics = order.logistics || {}
  return [
    logistics.portOfLoading && `From ${logistics.portOfLoading}`,
    logistics.portOfDischarge && `to ${logistics.portOfDischarge}`,
  ].filter(Boolean).join(' ')
}

export const vesselLine = (order) => {
  const logistics = order.logistics || {}
  return [
    logistics.vessel && `Vessel/Flight: ${logistics.vessel}`,
    logistics.voyage && `Voyage: ${logistics.voyage}`,
    logistics.etd && `ETD: ${fmtDate(logistics.etd)}`,
    logistics.eta && `ETA: ${fmtDate(logistics.eta)}`,
  ].filter(Boolean).join('   |   ')
}

export const HAIR_COLOR = HAIR
