// PDF 排版引擎：A4 版面、文本换行、表格自动分页、页脚与草稿水印
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib'

export const A4 = { width: 595.28, height: 841.89 }

export const INK = rgb(0.08, 0.08, 0.1)
export const MUTED = rgb(0.42, 0.42, 0.48)
export const HAIR = rgb(0.78, 0.78, 0.8)
export const SOFT = rgb(0.95, 0.95, 0.96)
export const ACCENT = rgb(0.91, 0.36, 0.02)

// Helvetica 使用 WinAnsi 编码，超出范围的字符会被替换，避免生成时报错
const WIN_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
const safeText = (input) => {
  let out = ''
  for (const ch of String(input ?? '')) {
    const code = ch.codePointAt(0)
    if (code === 9 || code === 10 || (code >= 32 && code <= 255) || WIN_EXTRA.includes(ch)) out += ch
    else out += '?'
  }
  return out
}

const base64ToBytes = (b64) => {
  if (typeof atob === 'function') {
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
    return bytes
  }
  return new Uint8Array(globalThis.Buffer.from(b64, 'base64'))
}

export async function embedImage(pdf, dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image')) return null
  try {
    const comma = dataUrl.indexOf(',')
    const header = dataUrl.slice(0, comma)
    const image = await (header.includes('png')
      ? pdf.embedPng(base64ToBytes(dataUrl.slice(comma + 1)))
      : pdf.embedJpg(base64ToBytes(dataUrl.slice(comma + 1))))
    return image
  } catch {
    return null
  }
}

export async function createPdf({ orientation = 'portrait', footerText = '' } = {}) {
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const oblique = await pdf.embedFont(StandardFonts.HelveticaOblique)
  const width = orientation === 'landscape' ? A4.height : A4.width
  const height = orientation === 'landscape' ? A4.width : A4.height
  const doc = new PdfDoc({ pdf, font, bold, oblique, width, height, footerText })
  doc.addPage()
  return doc
}

export class PdfDoc {
  constructor({ pdf, font, bold, oblique, width, height, footerText = '', margin = 40 }) {
    this.pdf = pdf
    this.font = font
    this.bold = bold
    this.oblique = oblique
    this.width = width
    this.height = height
    this.margin = margin
    this.footerText = footerText
    this.pages = []
    this.page = null
    this.y = height - margin
    this.continuation = ''
  }

  get left() { return this.margin }
  get right() { return this.width - this.margin }
  get contentWidth() { return this.width - this.margin * 2 }
  get bottom() { return this.margin + 22 }

  addPage() {
    const page = this.pdf.addPage([this.width, this.height])
    this.pages.push(page)
    this.page = page
    this.y = this.height - this.margin
    if (this.pages.length > 1 && this.continuation) {
      this.text(this.continuation, this.margin, this.y - 8, { size: 7.6, color: MUTED })
      this.text('CONTINUED', this.right - 130, this.y - 8, { size: 7.6, color: MUTED, align: 'right', width: 130 })
      this.hline(this.y - 14)
      this.y -= 28
    }
    return page
  }

  ensure(space) {
    if (this.y - space < this.bottom) this.addPage()
  }

  measure(str, size, bold = false, oblique = false) {
    const font = oblique ? this.oblique : bold ? this.bold : this.font
    return font.widthOfTextAtSize(safeText(str), size)
  }

  text(str, x, y, opts = {}) {
    const { size = 8.5, bold = false, oblique = false, color = INK, align = 'left', width = 0, opacity = 1 } = opts
    const value = safeText(str)
    if (!value) return 0
    const font = oblique ? this.oblique : bold ? this.bold : this.font
    const textWidth = font.widthOfTextAtSize(value, size)
    let drawX = x
    if (align === 'right') drawX = x + width - textWidth
    else if (align === 'center') drawX = x + (width - textWidth) / 2
    this.page.drawText(value, { x: drawX, y, size, font, color, opacity })
    return textWidth
  }

  wrap(str, maxWidth, size, bold = false) {
    const font = bold ? this.bold : this.font
    const source = safeText(str)
    const lines = []
    for (const para of source.split('\n')) {
      if (!para.trim()) { lines.push(''); continue }
      let line = ''
      for (const word of para.trim().split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word
        if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
          line = candidate
          continue
        }
        if (line) {
          lines.push(line)
        }
        if (font.widthOfTextAtSize(word, size) > maxWidth) {
          let chunk = ''
          for (const ch of word) {
            if (chunk && font.widthOfTextAtSize(chunk + ch, size) > maxWidth) {
              lines.push(chunk)
              chunk = ch
            } else {
              chunk += ch
            }
          }
          line = chunk
        } else {
          line = word
        }
      }
      lines.push(line)
    }
    return lines
  }

  paragraph(str, opts = {}) {
    const {
      x = this.margin,
      width = this.contentWidth,
      size = 8.3,
      lineHeight = size * 1.42,
      color = INK,
      bold = false,
      align = 'left',
      gap = 0,
    } = opts
    const lines = this.wrap(str, width, size, bold)
    for (const line of lines) {
      this.ensure(lineHeight)
      this.text(line, x, this.y - size, { size, color, bold, align, width })
      this.y -= lineHeight
    }
    this.y -= gap
  }

  hline(y, { color = HAIR, thickness = 0.6, x = this.margin, width = this.contentWidth } = {}) {
    this.page.drawLine({ start: { x, y }, end: { x: x + width, y }, thickness, color })
  }

  rect({ x = this.margin, y, width = this.contentWidth, height, color, borderColor, borderWidth = 0.6 }) {
    if (color) this.page.drawRectangle({ x, y, width, height, color })
    if (borderColor) this.page.drawRectangle({ x, y, width, height, borderColor, borderWidth })
  }

  labelValue(label, value, { x = this.margin, width = this.contentWidth, size = 8.2, gap = 12 } = {}) {
    this.ensure(size * 1.6)
    this.text(label, x, this.y - size, { size, color: MUTED })
    this.text(value, x, this.y - size, { size, align: 'right', width, bold: true })
    this.y -= size + gap
  }

  table({ columns, rows, x = this.margin, fontSize = 8.2, headerSize = 7.8, padding = 4, zebra = true, minRowHeight = 15 }) {
    const totalWidth = columns.reduce((sum, col) => sum + col.width, 0)
    const lineHeight = fontSize * 1.3
    const headerLineHeight = headerSize * 1.3

    const drawHeader = () => {
      const wrapped = columns.map((col) => this.wrap(col.label, col.width - padding * 2, headerSize, true))
      const headerHeight = Math.max(16, Math.max(...wrapped.map((lines) => lines.length)) * headerLineHeight + padding * 2)
      this.ensure(headerHeight + minRowHeight)
      this.page.drawRectangle({ x, y: this.y - headerHeight, width: totalWidth, height: headerHeight, color: SOFT })
      let cellX = x
      columns.forEach((col, index) => {
        let lineY = this.y - padding - headerSize
        wrapped[index].forEach((line) => {
          this.text(line, cellX + padding, lineY, { size: headerSize, bold: true, align: col.align, width: col.width - padding * 2 })
          lineY -= headerLineHeight
        })
        cellX += col.width
      })
      this.y -= headerHeight
      this.hline(this.y, { color: HAIR, thickness: 0.8, x, width: totalWidth })
    }

    drawHeader()

    rows.forEach((row, rowIndex) => {
      const cells = columns.map((col, index) =>
        this.wrap(row[index] ?? '', col.width - padding * 2, fontSize, false))
      const lines = Math.max(1, ...cells.map((cell) => cell.length))
      const rowHeight = Math.max(minRowHeight, lines * lineHeight + padding * 2)
      if (this.y - rowHeight < this.bottom) {
        this.addPage()
        drawHeader()
      }
      if (zebra && rowIndex % 2 === 1) {
        this.page.drawRectangle({ x, y: this.y - rowHeight, width: totalWidth, height: rowHeight, color: SOFT })
      }
      let cellX = x
      columns.forEach((col, index) => {
        let lineY = this.y - padding - fontSize
        cells[index].forEach((line) => {
          this.text(line, cellX + padding, lineY, { size: fontSize, bold: Boolean(col.bold), align: col.align, width: col.width - padding * 2 })
          lineY -= lineHeight
        })
        cellX += col.width
      })
      this.y -= rowHeight
      this.hline(this.y, { color: HAIR, thickness: 0.5, x, width: totalWidth })
    })

    this.y -= 8
  }

  totals(rows, { width = 215, size = 8.3, gap = 1 } = {}) {
    const x = this.right - width
    const lineHeight = size * 1.55
    if (this.y - rows.length * (lineHeight + gap) < this.bottom) this.addPage()
    rows.forEach((row) => {
      this.ensure(lineHeight)
      if (row.rule) this.hline(this.y - 2, { color: HAIR, x, width })
      this.text(row.label, x, this.y - size, { size: row.size || size, color: row.bold ? INK : MUTED, bold: Boolean(row.bold) })
      this.text(row.value, x, this.y - size, { size: row.size || size, bold: Boolean(row.bold), align: 'right', width })
      this.y -= lineHeight + gap
    })
    this.y -= 4
  }

  signature({ x, y, width = 170, label = 'Authorized Signature', name = '', date = '', align = 'left' }) {
    this.hline(y, { x, width, color: INK, thickness: 0.8 })
    this.text(label, x, y - 11, { size: 7.2, color: MUTED })
    if (name) this.text(name, x, y - 22, { size: 8.3, bold: true })
    if (date) this.text(`Date: ${date}`, x, y - 33, { size: 7.6, color: MUTED })
    return align
  }

  async finish({ watermark } = {}) {
    const total = this.pages.length
    this.pages.forEach((page, index) => {
      page.drawLine({
        start: { x: this.margin, y: this.margin + 16 },
        end: { x: this.width - this.margin, y: this.margin + 16 },
        thickness: 0.5,
        color: HAIR,
      })
      if (this.footerText) {
        page.drawText(safeText(this.footerText), { x: this.margin, y: this.margin + 4, size: 6.8, font: this.font, color: MUTED })
      }
      const pageLabel = `Page ${index + 1} of ${total}`
      page.drawText(pageLabel, {
        x: this.width - this.margin - this.measure(pageLabel, 6.8),
        y: this.margin + 4,
        size: 6.8,
        font: this.font,
        color: MUTED,
      })
      if (watermark) {
        const textWidth = this.bold.widthOfTextAtSize(safeText(watermark), 44)
        page.drawText(safeText(watermark), {
          x: (this.width - textWidth) / 2 - 40,
          y: this.height * 0.45,
          size: 44,
          font: this.bold,
          color: ACCENT,
          opacity: 0.08,
          rotate: degrees(35),
        })
      }
    })
    return this.pdf.save()
  }
}
