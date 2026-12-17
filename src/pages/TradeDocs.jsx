import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CO_FORM_TYPES,
  CURRENCIES,
  DEFAULT_TERMS,
  INCOTERMS,
  PACKAGE_TYPES,
  PAYMENT_TERMS,
  SHIPPING_METHODS,
  emptyItem,
  emptyOrder,
  emptyPackage,
  normalizeOrder,
  orderFolderName,
  sampleOrder,
} from '../lib/tradeDocs/model'
import { computeTotals } from '../lib/tradeDocs/calc'
import { validateOrder } from '../lib/tradeDocs/validate'
import { amountInWords } from '../lib/tradeDocs/amountWords'
import { amount, todayISO, volume, weight } from '../lib/tradeDocs/format'
import { buildOrderZip, mergeDocuments, renderAll } from '../lib/tradeDocs/pdf/generate'
import { Checkbox, Field, Grid, Section } from '../components/tradeDocs/FormControls'
import { ItemsEditor, PackagesEditor } from '../components/tradeDocs/Editors'
import './TradeDocs.css'

const STORAGE_KEY = 'toastduck.tradeDocs.order.v1'

const loadStoredOrder = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeOrder(JSON.parse(raw))
  } catch {
    // 本地缓存损坏时退回空订单
  }
  return emptyOrder()
}

function TradeDocs() {
  const [order, setOrder] = useState(loadStoredOrder)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState('')
  const [outputs, setOutputs] = useState(null)
  const [preview, setPreview] = useState(null)
  const [notice, setNotice] = useState('')
  const fileRef = useRef(null)
  const urlsRef = useRef([])

  const totals = useMemo(() => computeTotals(order), [order])
  const validation = useMemo(() => validateOrder(order, totals), [order, totals])
  const orderSignature = useMemo(() => JSON.stringify(order), [order])
  const currency = order.meta.currency

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(order))
      } catch {
        // 数据过大时忽略缓存失败，不影响生成
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [order])

  useEffect(() => {
    const urls = urlsRef.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const update = (group, key, value) =>
    setOrder((prev) => ({ ...prev, [group]: { ...prev[group], [key]: value } }))

  const updateSetting = (key, value) =>
    setOrder((prev) => ({ ...prev, settings: { ...prev.settings, [key]: value } }))

  const updateTerm = (key, value) =>
    setOrder((prev) => ({ ...prev, terms: { ...prev.terms, [key]: value } }))

  const updateItem = (id, key, value) =>
    setOrder((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }))

  const updatePackage = (id, key, value) =>
    setOrder((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) => (pkg.id === id ? { ...pkg, [key]: value } : pkg)),
    }))

  const revokeAll = () => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    urlsRef.current = []
  }

  const createUrl = (bytes, type) => {
    const url = URL.createObjectURL(new Blob([bytes], { type }))
    urlsRef.current.push(url)
    return url
  }

  const handleGenerate = async () => {
    if (generating || !validation.canGenerate) return
    setGenerating(true)
    setOutputs(null)
    setPreview(null)
    setNotice('')
    revokeAll()
    try {
      const docs = await renderAll(order, totals, (label) => setProgress(`正在生成 ${label}…`))
      const docOutputs = docs.map((doc) => ({
        key: doc.key,
        label: doc.label,
        fileName: doc.fileName,
        size: doc.bytes.length,
        url: createUrl(doc.bytes, 'application/pdf'),
      }))

      setProgress('正在合并六份 PDF…')
      const mergedBytes = await mergeDocuments(docs)
      const mergedUrl = createUrl(mergedBytes, 'application/pdf')

      setProgress('正在按订单号打包…')
      const zipBytes = await buildOrderZip(order, docs)
      const zipUrl = createUrl(zipBytes, 'application/zip')

      setOutputs({
        docs: docOutputs,
        mergedUrl,
        zipUrl,
        signature: orderSignature,
        generatedAt: new Date().toLocaleString('zh-CN'),
      })
    } catch (error) {
      setNotice(`生成失败：${error.message}`)
    } finally {
      setGenerating(false)
      setProgress('')
    }
  }

  const handleDownload = (url, name) => {
    const link = document.createElement('a')
    link.href = url
    link.download = name
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(order, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    handleDownload(url, `${orderFolderName(order)}.json`)
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const handleImportJson = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      setOrder(normalizeOrder(parsed))
      setOutputs(null)
      setNotice('已导入订单数据')
    } catch {
      setNotice('JSON 解析失败，请检查文件格式')
    } finally {
      event.target.value = ''
    }
  }

  const handleLogo = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setNotice('Logo 超过 2MB，请压缩后再上传')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      updateSetting('logoDataUrl', String(reader.result))
      updateSetting('logoFileName', file.name)
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const fillToday = () => {
    const today = todayISO()
    setOrder((prev) => ({
      ...prev,
      meta: { ...prev.meta, orderDate: prev.meta.orderDate || today, invoiceDate: prev.meta.invoiceDate || today },
    }))
  }

  const resetOrder = () => {
    if (!window.confirm('清空当前订单所有录入内容？此操作不可撤销。')) return
    revokeAll()
    setOutputs(null)
    setOrder(emptyOrder())
  }

  const stale = Boolean(outputs && outputs.signature !== orderSignature)
  const folder = orderFolderName(order)

  return (
    <div className="td-page">
      <header className="td-head">
        <div className="td-head-text">
          <h1>贸易单证</h1>
          <p className="td-head-sub">一次录入 · 六份英文单证 · 数据同源</p>
        </div>
        <div className="td-head-actions">
          <button type="button" className="td-btn" onClick={() => { setOrder(sampleOrder()); setOutputs(null) }}>载入示例</button>
          <button type="button" className="td-btn" onClick={() => fileRef.current?.click()}>导入 JSON</button>
          <button type="button" className="td-btn" onClick={handleExportJson}>导出 JSON</button>
          <button type="button" className="td-btn td-btn--danger" onClick={resetOrder}>清空</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImportJson} />
        </div>
      </header>

      {notice ? <p className="td-notice" role="status">{notice}</p> : null}

      <div className="td-layout">
        <main className="td-main">
          <Section title="1. 基本订单信息" subtitle="Order Information">
            <Grid columns={3}>
              <Field label="Order Number 订单编号" value={order.meta.orderNo} onChange={(v) => update('meta', 'orderNo', v)} placeholder="Order-2026-001" />
              <Field label="Contract Number 合同编号" value={order.meta.contractNo} onChange={(v) => update('meta', 'contractNo', v)} />
              <Field label="PI Number 形式发票编号" value={order.meta.piNo} onChange={(v) => update('meta', 'piNo', v)} />
              <Field label="Invoice Number 商业发票编号" value={order.meta.invoiceNo} onChange={(v) => update('meta', 'invoiceNo', v)} />
              <Field label="Packing List No. 装箱单编号" value={order.meta.packingListNo} onChange={(v) => update('meta', 'packingListNo', v)} />
              <Field label="Currency 交易币种" value={order.meta.currency} onChange={(v) => update('meta', 'currency', v)} options={CURRENCIES} />
              <Field label="Order Date 订单日期" type="date" value={order.meta.orderDate} onChange={(v) => update('meta', 'orderDate', v)} />
              <Field label="Invoice Date 发票日期" type="date" value={order.meta.invoiceDate} onChange={(v) => update('meta', 'invoiceDate', v)} />
              <Field label="PI Validity 形式发票有效期" type="date" value={order.meta.piValidityDate} onChange={(v) => update('meta', 'piValidityDate', v)} />
              <Field label="Contract Date 合同日期" type="date" value={order.meta.contractDate} onChange={(v) => update('meta', 'contractDate', v)} />
              <Field label="Delivery Date 交货日期" type="date" value={order.meta.deliveryDate} onChange={(v) => update('meta', 'deliveryDate', v)} />
              <Field label="Trade Terms 贸易术语" value={order.meta.tradeTerms} onChange={(v) => update('meta', 'tradeTerms', v)} options={INCOTERMS} />
              <Field label="Payment Terms 付款方式" value={order.meta.paymentTerms} onChange={(v) => update('meta', 'paymentTerms', v)} options={PAYMENT_TERMS} />
              <Field label="Country of Origin 原产国" value={order.meta.originCountry} onChange={(v) => update('meta', 'originCountry', v)} />
              <Field label="Country of Destination 目的国" value={order.meta.destinationCountry} onChange={(v) => update('meta', 'destinationCountry', v)} />
            </Grid>
            <div className="td-inline-actions">
              <button type="button" className="td-btn td-btn--ghost" onClick={fillToday}>填入今天日期</button>
            </div>
          </Section>

          <Section title="2. 出口商 / Exporter (Seller)">
            <Grid columns={3}>
              <Field label="Company Name 公司名称" value={order.exporter.companyName} onChange={(v) => update('exporter', 'companyName', v)} />
              <Field label="Contact Person 联系人" value={order.exporter.contactPerson} onChange={(v) => update('exporter', 'contactPerson', v)} />
              <Field label="Telephone 电话" value={order.exporter.telephone} onChange={(v) => update('exporter', 'telephone', v)} />
              <Field label="Email 邮箱" value={order.exporter.email} onChange={(v) => update('exporter', 'email', v)} />
              <Field label="Tax ID / Reg. No. 税号" value={order.exporter.taxId} onChange={(v) => update('exporter', 'taxId', v)} />
              <Field label="Bank Name 银行名称" value={order.exporter.bankName} onChange={(v) => update('exporter', 'bankName', v)} />
              <Field label="Company Address 公司地址" type="textarea" rows={2} value={order.exporter.address} onChange={(v) => update('exporter', 'address', v)} wide />
              <Field label="Account Name 账户名" value={order.exporter.accountName} onChange={(v) => update('exporter', 'accountName', v)} />
              <Field label="Account No. / IBAN 账号" value={order.exporter.accountNumber} onChange={(v) => update('exporter', 'accountNumber', v)} />
              <Field label="SWIFT / BIC" value={order.exporter.swift} onChange={(v) => update('exporter', 'swift', v)} />
              <Field label="Bank Address 银行地址" value={order.exporter.bankAddress} onChange={(v) => update('exporter', 'bankAddress', v)} wide />
            </Grid>
          </Section>

          <Section title="3. 进口商、收货人与通知方" subtitle="Importer / Consignee / Notify Party">
            <Grid columns={3}>
              <Field label="Company Name 公司名称" value={order.importer.companyName} onChange={(v) => update('importer', 'companyName', v)} />
              <Field label="Contact Person 联系人" value={order.importer.contactPerson} onChange={(v) => update('importer', 'contactPerson', v)} />
              <Field label="Telephone 电话" value={order.importer.telephone} onChange={(v) => update('importer', 'telephone', v)} />
              <Field label="Company Address 地址" type="textarea" rows={2} value={order.importer.address} onChange={(v) => update('importer', 'address', v)} wide />
              <Field label="Email 邮箱" value={order.importer.email} onChange={(v) => update('importer', 'email', v)} />
              <Field label="Tax ID / Reg. No. 税号" value={order.importer.taxId} onChange={(v) => update('importer', 'taxId', v)} />
            </Grid>

            <div className="td-subhead">
              <span>收货人 Consignee</span>
              <Checkbox
                label="与 Buyer 相同"
                checked={order.delivery.consigneeSameAsBuyer}
                onChange={(v) => update('delivery', 'consigneeSameAsBuyer', v)}
              />
            </div>
            <Grid columns={1}>
              <Field
                label="Consignee Name 收货人"
                value={order.delivery.consigneeSameAsBuyer ? order.importer.companyName : order.delivery.consigneeName}
                onChange={(v) => update('delivery', 'consigneeName', v)}
                disabled={order.delivery.consigneeSameAsBuyer}
                hint="勾选后自动引用进口商信息"
              />
              <Field
                label="Consignee Address 收货地址"
                value={order.delivery.consigneeSameAsBuyer ? order.importer.address : order.delivery.consigneeAddress}
                onChange={(v) => update('delivery', 'consigneeAddress', v)}
                disabled={order.delivery.consigneeSameAsBuyer}
                wide
              />
            </Grid>

            <div className="td-subhead">
              <span>通知方 Notify Party</span>
              <Checkbox
                label="与收货人相同"
                checked={order.delivery.notifySameAsConsignee}
                onChange={(v) => update('delivery', 'notifySameAsConsignee', v)}
              />
            </div>
            <Grid columns={1}>
              <Field
                label="Notify Party Name 通知方"
                value={order.delivery.notifySameAsConsignee
                  ? (order.delivery.consigneeSameAsBuyer ? order.importer.companyName : order.delivery.consigneeName)
                  : order.delivery.notifyName}
                onChange={(v) => update('delivery', 'notifyName', v)}
                disabled={order.delivery.notifySameAsConsignee}
              />
              <Field
                label="Notify Party Address 通知方地址"
                value={order.delivery.notifySameAsConsignee
                  ? (order.delivery.consigneeSameAsBuyer ? order.importer.address : order.delivery.consigneeAddress)
                  : order.delivery.notifyAddress}
                onChange={(v) => update('delivery', 'notifyAddress', v)}
                disabled={order.delivery.notifySameAsConsignee}
                wide
              />
            </Grid>
          </Section>

          <Section title="4. 商品明细" subtitle={`${order.items.length} 个商品 · 金额自动计算`}>
            <ItemsEditor
              items={totals.items}
              currency={currency}
              onUpdate={updateItem}
              onAdd={() => setOrder((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }))}
              onRemove={(id) => setOrder((prev) => ({
                ...prev,
                items: prev.items.length > 1 ? prev.items.filter((item) => item.id !== id) : prev.items,
              }))}
            />
          </Section>

          <Section title="5. 物流与运输">
            <Grid columns={2}>
              <Field label="Shipping Method 运输方式" value={order.logistics.method} onChange={(v) => update('logistics', 'method', v)} options={SHIPPING_METHODS} />
              <Field label="Port of Loading 起运港" value={order.logistics.portOfLoading} onChange={(v) => update('logistics', 'portOfLoading', v)} />
              <Field label="Port of Discharge 卸货港" value={order.logistics.portOfDischarge} onChange={(v) => update('logistics', 'portOfDischarge', v)} />
              <Field label="Place of Receipt 收货地" value={order.logistics.placeOfReceipt} onChange={(v) => update('logistics', 'placeOfReceipt', v)} />
              <Field label="Place of Delivery 交货地" value={order.logistics.placeOfDelivery} onChange={(v) => update('logistics', 'placeOfDelivery', v)} />
              <Field label="Vessel / Flight 船名或航班" value={order.logistics.vessel} onChange={(v) => update('logistics', 'vessel', v)} />
              <Field label="Voyage No. 航次" value={order.logistics.voyage} onChange={(v) => update('logistics', 'voyage', v)} />
              <Field label="ETD 预计离港" type="date" value={order.logistics.etd} onChange={(v) => update('logistics', 'etd', v)} />
              <Field label="ETA 预计到港" type="date" value={order.logistics.eta} onChange={(v) => update('logistics', 'eta', v)} />
              <Field label="Booking No. 订舱号" value={order.logistics.bookingNo} onChange={(v) => update('logistics', 'bookingNo', v)} />
              <Field label="Forwarding Agent 货代" value={order.logistics.forwarder} onChange={(v) => update('logistics', 'forwarder', v)} />
              <Field label="Container No. 箱号" value={order.logistics.containerNo} onChange={(v) => update('logistics', 'containerNo', v)} />
              <Field label="Seal No. 铅封号" value={order.logistics.sealNo} onChange={(v) => update('logistics', 'sealNo', v)} />
              <Field label="Package Type 包装类型" value={order.logistics.packageType} onChange={(v) => update('logistics', 'packageType', v)} options={PACKAGE_TYPES} />
              <Field label="B/L Type 提单类型" value={order.logistics.blType} onChange={(v) => update('logistics', 'blType', v)} />
              <Field label="Freight Terms 运费条款" value={order.logistics.freightTerms} onChange={(v) => update('logistics', 'freightTerms', v)} options={['Prepaid', 'Collect']} />
            </Grid>
            <Grid columns={1}>
              <Field label="Shipping Marks 唛头" type="textarea" rows={3} value={order.logistics.shippingMarks} onChange={(v) => update('logistics', 'shippingMarks', v)} />
              <Field label="Special Instructions 特殊要求" type="textarea" rows={2} value={order.logistics.specialInstructions} onChange={(v) => update('logistics', 'specialInstructions', v)} />
            </Grid>

            <div className="td-subhead"><span>费用 Charges</span></div>
            <Grid columns={3}>
              <Field label={`Freight (${currency}) 运费`} type="number" value={order.logistics.freight} onChange={(v) => update('logistics', 'freight', v)} />
              <Field label={`Insurance (${currency}) 保险费`} type="number" value={order.logistics.insurance} onChange={(v) => update('logistics', 'insurance', v)} />
              <div className="td-checks">
                <Checkbox label="运费计入发票总额" checked={order.logistics.freightIncluded} onChange={(v) => update('logistics', 'freightIncluded', v)} />
                <Checkbox label="保险费计入发票总额" checked={order.logistics.insuranceIncluded} onChange={(v) => update('logistics', 'insuranceIncluded', v)} />
              </div>
            </Grid>
            <p className="td-tip">不同 Incoterms 的费用责任不同：费用默认单独列示、不计入发票金额，需要计入时请手动勾选。</p>
          </Section>

          <Section title="6. 包装明细" subtitle={`${order.packages.length} 个包装单元 · CBM 自动计算`}>
            <PackagesEditor
              packages={totals.packages}
              onUpdate={updatePackage}
              onAdd={() => setOrder((prev) => ({ ...prev, packages: [...prev.packages, emptyPackage()] }))}
              onRemove={(id) => setOrder((prev) => ({
                ...prev,
                packages: prev.packages.length > 1 ? prev.packages.filter((pkg) => pkg.id !== id) : prev.packages,
              }))}
            />
          </Section>

          <Section title="7. 合同条款" subtitle="Sales Contract Clauses" defaultOpen={false}>
            <Grid columns={2}>
              <Field label="包装要求 Packing" type="textarea" value={order.terms.packing} onChange={(v) => updateTerm('packing', v)} wide />
              <Field label="单据要求 Shipping Documents" type="textarea" value={order.terms.shippingDocs} onChange={(v) => updateTerm('shippingDocs', v)} wide />
              <Field label="质量要求 Quality" type="textarea" value={order.terms.quality} onChange={(v) => updateTerm('quality', v)} wide />
              <Field label="检验条款 Inspection" type="textarea" value={order.terms.inspection} onChange={(v) => updateTerm('inspection', v)} wide />
              <Field label="不可抗力 Force Majeure" type="textarea" value={order.terms.forceMajeure} onChange={(v) => updateTerm('forceMajeure', v)} wide />
              <Field label="争议解决 Dispute Resolution" type="textarea" value={order.terms.dispute} onChange={(v) => updateTerm('dispute', v)} wide />
              <Field label="适用法律 Governing Law" type="textarea" rows={2} value={order.terms.governingLaw} onChange={(v) => updateTerm('governingLaw', v)} wide />
            </Grid>
            <div className="td-inline-actions">
              <button
                type="button"
                className="td-btn td-btn--ghost"
                onClick={() => setOrder((prev) => ({ ...prev, terms: { ...DEFAULT_TERMS } }))}
              >
                恢复默认条款
              </button>
            </div>
          </Section>

          <Section title="8. 页眉与签发设置" defaultOpen={false}>
            <Grid columns={3}>
              <Field label="Authorized Signatory 签字人" value={order.settings.authorizedSignatory} onChange={(v) => updateSetting('authorizedSignatory', v)} />
              <Field label="C/O Form 原产地证形式" value={order.settings.coFormType} onChange={(v) => updateSetting('coFormType', v)} options={CO_FORM_TYPES} />
              <Field label="Issuing Authority 签发机构" value={order.settings.issuingAuthority} onChange={(v) => updateSetting('issuingAuthority', v)} />
              <Field label="Footer 页脚文字" value={order.settings.footerText} onChange={(v) => updateSetting('footerText', v)} wide />
            </Grid>
            <div className="td-logo-row">
              <div>
                <span className="td-field-label">Company Logo 公司 Logo</span>
                <div className="td-logo-actions">
                  <label className="td-btn td-btn--ghost td-file-btn">
                    选择图片
                    <input type="file" accept="image/png,image/jpeg" hidden onChange={handleLogo} />
                  </label>
                  {order.settings.logoDataUrl ? (
                    <>
                      <img src={order.settings.logoDataUrl} alt="logo" className="td-logo-preview" />
                      <button type="button" className="td-btn td-btn--ghost" onClick={() => { updateSetting('logoDataUrl', ''); updateSetting('logoFileName', '') }}>移除</button>
                    </>
                  ) : <span className="td-field-hint">PNG / JPG，建议不超过 2MB，绘制在页眉左上角</span>}
                </div>
              </div>
            </div>
          </Section>
        </main>

        <aside className="td-side">
          <div className="td-card">
            <h2 className="td-card-title">订单汇总</h2>
            <dl className="td-summary">
              <div><dt>商品金额</dt><dd>{currency} {amount(totals.subtotal)}</dd></div>
              <div><dt>发票总额</dt><dd className="td-strong">{currency} {amount(totals.invoiceTotal)}</dd></div>
              <div><dt>商品 / 件数</dt><dd>{amount(totals.itemsQuantity, 0)} / {amount(totals.totalCartons, 0)}</dd></div>
              <div><dt>净重 / 毛重</dt><dd>{weight(totals.netWeight)} / {weight(totals.grossWeight)} KGS</dd></div>
              <div><dt>总体积</dt><dd>{volume(totals.totalCbm)} CBM</dd></div>
            </dl>
            <p className="td-words">{amountInWords(totals.invoiceTotal, currency)}</p>
          </div>

          <div className="td-card">
            <h2 className="td-card-title">
              生成前校验
              <span className={`td-badge${validation.errors.length ? ' td-badge--error' : ' td-badge--ok'}`}>
                {validation.errors.length ? `${validation.errors.length} 项必须修复` : '可生成'}
              </span>
            </h2>
            {validation.issues.length === 0 ? (
              <p className="td-check-ok">必填项与交叉数据检查均通过</p>
            ) : (
              <ul className="td-issues">
                {validation.errors.map((issue, index) => (
                  <li key={`error-${index}`} className="td-issue td-issue--error">{issue.message}</li>
                ))}
                {validation.warnings.map((issue, index) => (
                  <li key={`warn-${index}`} className="td-issue td-issue--warn">{issue.message}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="td-card">
            <h2 className="td-card-title">单证输出</h2>
            <button
              type="button"
              className="td-btn td-btn--primary td-generate"
              onClick={handleGenerate}
              disabled={generating || !validation.canGenerate}
            >
              {generating ? (progress || '正在生成…') : '生成六份 PDF'}
            </button>
            {!validation.canGenerate ? (
              <p className="td-tip td-tip--warn">先补齐 {validation.errors.length} 项必填数据，才能生成单证。</p>
            ) : null}
            {notice ? <p className="td-tip td-tip--warn">{notice}</p> : null}

            {outputs ? (
              <>
                {stale ? <p className="td-tip td-tip--warn">订单已修改，当前文件基于旧数据，请重新生成。</p> : null}
                <ul className="td-output-list">
                  {outputs.docs.map((doc, index) => (
                    <li key={doc.key}>
                      <span className="td-output-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="td-output-name">{doc.label}</span>
                      <button type="button" className="td-link-btn" onClick={() => setPreview({ url: doc.url, title: doc.label })}>预览</button>
                      <button
                        type="button"
                        className="td-link-btn"
                        onClick={() => handleDownload(doc.url, `${folder}-${doc.fileName}`)}
                      >
                        下载
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="td-output-actions">
                  <button type="button" className="td-btn td-btn--ghost" onClick={() => handleDownload(outputs.mergedUrl, `${folder}.pdf`)}>
                    合并 PDF
                  </button>
                  <button type="button" className="td-btn td-btn--ghost" onClick={() => handleDownload(outputs.zipUrl, `${folder}.zip`)}>
                    打包 ZIP
                  </button>
                </div>
                <p className="td-tip">生成时间 {outputs.generatedAt}</p>
              </>
            ) : (
              <p className="td-tip">六份 PDF 会在浏览器本地生成，不会上传任何订单数据。</p>
            )}
          </div>
        </aside>
      </div>

      {preview ? (
        <div className="td-modal" role="dialog" aria-modal="true" onClick={() => setPreview(null)}>
          <div className="td-modal-body" onClick={(event) => event.stopPropagation()}>
            <header className="td-modal-head">
              <span>{preview.title}</span>
              <button type="button" className="td-btn td-btn--ghost" onClick={() => setPreview(null)}>关闭</button>
            </header>
            <iframe className="td-modal-frame" src={preview.url} title={preview.title} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default TradeDocs
