import { Icon, ToolHeader } from '../components/ToolUI'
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
  setBaseNo,
  setDocumentNo,
} from '../lib/tradeDocs/model'
import { computeTotals } from '../lib/tradeDocs/calc'
import { exportableOrder, paymentOptions, paymentQr } from '../lib/tradeDocs/payment'
import { validateOrder } from '../lib/tradeDocs/validate'
import { amountInWords } from '../lib/tradeDocs/amountWords'
import { amount, todayISO, volume, weight } from '../lib/tradeDocs/format'
import { DOC_DEFINITIONS, buildOrderZip, mergeDocuments, renderAll } from '../lib/tradeDocs/pdf/generate'
import { Checkbox, Field, Grid, Section } from '../components/tradeDocs/FormControls'
import { ItemsEditor, PackagesEditor } from '../components/tradeDocs/Editors'
import './TradeDocs.css'

const STORAGE_KEY = 'toastduck.tradeDocs.order.v1'
const numberFields = [
  ['orderNo', '订单编号', 'Order Number'],
  ['contractNo', '合同编号', 'Contract Number'],
  ['piNo', '形式发票编号', 'PI Number'],
  ['invoiceNo', '商业发票编号', 'Invoice Number'],
  ['packingListNo', '装箱单编号', 'Packing List No.'],
]
const documentNames = {
  pi: '形式发票', ci: '商业发票', pl: '装箱单',
  sc: '销售合同', co: '原产地证草稿', si: '装运指示',
}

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
  const qrOptions = paymentOptions(order.meta.paymentTerms)
  const selectedQr = paymentQr(order.meta)
  const usesQr = qrOptions.length > 0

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

  const updateBaseNo = (value) =>
    setOrder((prev) => ({ ...prev, meta: setBaseNo(prev.meta, value) }))

  const updateDocumentNo = (key, value) =>
    setOrder((prev) => ({ ...prev, meta: setDocumentNo(prev.meta, key, value) }))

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
    const blob = new Blob([JSON.stringify(exportableOrder(order), null, 2)], { type: 'application/json' })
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
    <div className="tool td-page">
      <ToolHeader title="贸易单证" caption="TRADE DOCUMENTS">
        <div className="td-head-actions">
          <button type="button" className="td-btn" onClick={() => { setOrder(sampleOrder()); setOutputs(null) }}><Icon name="file" />载入示例</button>
          <button type="button" className="td-btn" onClick={() => fileRef.current?.click()}><Icon name="upload" />导入 JSON</button>
          <button type="button" className="td-btn" onClick={handleExportJson}><Icon name="download" />导出 JSON</button>
          <button type="button" className="td-btn td-btn--danger" onClick={resetOrder}><Icon name="trash" />清空</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImportJson} />
        </div>
      </ToolHeader>

      {notice ? <p className="td-notice" role="status">{notice}</p> : null}

      <div className="td-layout">
        <main className="td-main">
          <Section number="01" defaultOpen title="基本订单信息" subtitle="Order Information">
            <Grid columns={3}>
              <Field
                label="主编号" english="Base Number" wide
                value={order.meta.baseNo} onChange={updateBaseNo}
                placeholder="例如 2026-001"
                hint="只填一次，下方五个编号自动添加前缀。单独修改的编号将停止联动。"
              />
              {numberFields.map(([key, label, english]) => (
                <div className="td-number-field" key={key}>
                  <Field label={label} english={english} value={order.meta[key]} onChange={(v) => updateDocumentNo(key, v)} />
                  {order.meta.manualNumbers.includes(key) && (
                    <div className="td-field-hint">
                      已单独填写
                      <button
                        type="button" className="td-link-btn" aria-label={`恢复${label}联动`}
                        onClick={() => updateDocumentNo(key)}
                      >恢复联动</button>
                    </div>
                  )}
                </div>
              ))}
              <Field label="交易币种" english="Currency" value={order.meta.currency} onChange={(v) => update('meta', 'currency', v)} options={CURRENCIES} />
              <Field label="订单日期" english="Order Date" type="date" value={order.meta.orderDate} onChange={(v) => update('meta', 'orderDate', v)} />
              <Field label="发票日期" english="Invoice Date" type="date" value={order.meta.invoiceDate} onChange={(v) => update('meta', 'invoiceDate', v)} />
              <Field label="形式发票有效期" english="PI Validity" type="date" value={order.meta.piValidityDate} onChange={(v) => update('meta', 'piValidityDate', v)} />
              <Field label="合同日期" english="Contract Date" type="date" value={order.meta.contractDate} onChange={(v) => update('meta', 'contractDate', v)} />
              <Field label="交货日期" english="Delivery Date" type="date" value={order.meta.deliveryDate} onChange={(v) => update('meta', 'deliveryDate', v)} />
              <Field label="贸易术语" english="Trade Terms" value={order.meta.tradeTerms} onChange={(v) => update('meta', 'tradeTerms', v)} options={INCOTERMS} />
              <Field label="付款方式" english="Payment Terms" value={order.meta.paymentTerms} onChange={(v) => update('meta', 'paymentTerms', v)} options={PAYMENT_TERMS} />
              <Field label="原产国" english="Country of Origin" value={order.meta.originCountry} onChange={(v) => update('meta', 'originCountry', v)} />
              <Field label="目的国" english="Country of Destination" value={order.meta.destinationCountry} onChange={(v) => update('meta', 'destinationCountry', v)} />
              {usesQr && (
                <fieldset className="td-qr td-field--wide">
                  <legend className="td-field-label">收款二维码 <small>{order.meta.paymentTerms}</small></legend>
                  <div className="td-qr-options">
                    {qrOptions.map((qr) => (
                      <label className="td-qr-option" key={qr.name}>
                        <img src={qr.url.href} alt={qr.label + '收款码'} />
                        <span>
                          {qrOptions.length > 1 && (
                            <input type="radio" name="alipayQr" value={qr.name}
                              checked={selectedQr === qr} onChange={() => update('meta', 'alipayQr', qr.name)} />
                          )}
                          {qr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="td-tip">请核对收款人。所选二维码将放入形式发票和 ZIP，导出文件不含银行资料。</p>
                  {selectedQr && <a className="td-link-btn" href={selectedQr.url.href} download={selectedQr.name}>下载收款码原图</a>}
                </fieldset>
              )}
            </Grid>
            <div className="td-inline-actions">
              <button type="button" className="td-btn td-btn--ghost" onClick={fillToday}>填入今天日期</button>
            </div>
          </Section>

          <Section number="02" title="出口商" subtitle="Exporter (Seller)">
            <Grid columns={3}>
              <Field label="公司名称" english="Company Name" value={order.exporter.companyName} onChange={(v) => update('exporter', 'companyName', v)} />
              <Field label="联系人" english="Contact Person" value={order.exporter.contactPerson} onChange={(v) => update('exporter', 'contactPerson', v)} />
              <Field label="电话" english="Telephone" value={order.exporter.telephone} onChange={(v) => update('exporter', 'telephone', v)} />
              <Field label="邮箱" english="Email" value={order.exporter.email} onChange={(v) => update('exporter', 'email', v)} />
              <Field label="税号" english="Tax ID / Reg. No." value={order.exporter.taxId} onChange={(v) => update('exporter', 'taxId', v)} />
              {!usesQr && <Field label="银行名称" english="Bank Name" value={order.exporter.bankName} onChange={(v) => update('exporter', 'bankName', v)} />}
              <Field label="公司地址" english="Company Address" type="textarea" rows={2} value={order.exporter.address} onChange={(v) => update('exporter', 'address', v)} wide />
              {!usesQr && (
                <>
                  <Field label="账户名" english="Account Name" value={order.exporter.accountName} onChange={(v) => update('exporter', 'accountName', v)} />
                  <Field label="账号" english="Account No. / IBAN" value={order.exporter.accountNumber} onChange={(v) => update('exporter', 'accountNumber', v)} />
                  <Field label="SWIFT / BIC" value={order.exporter.swift} onChange={(v) => update('exporter', 'swift', v)} />
                  <Field label="银行地址" english="Bank Address" value={order.exporter.bankAddress} onChange={(v) => update('exporter', 'bankAddress', v)} wide />
                </>
              )}
            </Grid>
          </Section>

          <Section number="03" title="进口商、收货人与通知方" subtitle="Importer / Consignee / Notify Party">
            <Grid columns={3}>
              <Field label="公司名称" english="Company Name" value={order.importer.companyName} onChange={(v) => update('importer', 'companyName', v)} />
              <Field label="联系人" english="Contact Person" value={order.importer.contactPerson} onChange={(v) => update('importer', 'contactPerson', v)} />
              <Field label="电话" english="Telephone" value={order.importer.telephone} onChange={(v) => update('importer', 'telephone', v)} />
              <Field label="地址" english="Company Address" type="textarea" rows={2} value={order.importer.address} onChange={(v) => update('importer', 'address', v)} wide />
              <Field label="邮箱" english="Email" value={order.importer.email} onChange={(v) => update('importer', 'email', v)} />
              <Field label="税号" english="Tax ID / Reg. No." value={order.importer.taxId} onChange={(v) => update('importer', 'taxId', v)} />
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
                label="收货人" english="Consignee Name"
                value={order.delivery.consigneeSameAsBuyer ? order.importer.companyName : order.delivery.consigneeName}
                onChange={(v) => update('delivery', 'consigneeName', v)}
                disabled={order.delivery.consigneeSameAsBuyer}
                hint="勾选后自动引用进口商信息"
              />
              <Field
                label="收货地址" english="Consignee Address"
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
                label="通知方" english="Notify Party Name"
                value={order.delivery.notifySameAsConsignee
                  ? (order.delivery.consigneeSameAsBuyer ? order.importer.companyName : order.delivery.consigneeName)
                  : order.delivery.notifyName}
                onChange={(v) => update('delivery', 'notifyName', v)}
                disabled={order.delivery.notifySameAsConsignee}
              />
              <Field
                label="通知方地址" english="Notify Party Address"
                value={order.delivery.notifySameAsConsignee
                  ? (order.delivery.consigneeSameAsBuyer ? order.importer.address : order.delivery.consigneeAddress)
                  : order.delivery.notifyAddress}
                onChange={(v) => update('delivery', 'notifyAddress', v)}
                disabled={order.delivery.notifySameAsConsignee}
                wide
              />
            </Grid>
          </Section>

          <Section number="04" title="商品明细" subtitle={`${order.items.length} 个商品 · 金额自动计算`}>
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

          <Section number="05" title="物流与运输" subtitle="选填">
            <Grid columns={2}>
              <Field label="运输方式" english="Shipping Method" value={order.logistics.method} onChange={(v) => update('logistics', 'method', v)} options={SHIPPING_METHODS} placeholder="未填写" />
              <Field label="起运港" english="Port of Loading" value={order.logistics.portOfLoading} onChange={(v) => update('logistics', 'portOfLoading', v)} />
              <Field label="卸货港" english="Port of Discharge" value={order.logistics.portOfDischarge} onChange={(v) => update('logistics', 'portOfDischarge', v)} />
              <Field label="收货地" english="Place of Receipt" value={order.logistics.placeOfReceipt} onChange={(v) => update('logistics', 'placeOfReceipt', v)} />
              <Field label="交货地" english="Place of Delivery" value={order.logistics.placeOfDelivery} onChange={(v) => update('logistics', 'placeOfDelivery', v)} />
              <Field label="船名或航班" english="Vessel / Flight" value={order.logistics.vessel} onChange={(v) => update('logistics', 'vessel', v)} />
              <Field label="航次" english="Voyage No." value={order.logistics.voyage} onChange={(v) => update('logistics', 'voyage', v)} />
              <Field label="预计离港" english="ETD" type="date" value={order.logistics.etd} onChange={(v) => update('logistics', 'etd', v)} />
              <Field label="预计到港" english="ETA" type="date" value={order.logistics.eta} onChange={(v) => update('logistics', 'eta', v)} />
              <Field label="订舱号" english="Booking No." value={order.logistics.bookingNo} onChange={(v) => update('logistics', 'bookingNo', v)} />
              <Field label="货代" english="Forwarding Agent" value={order.logistics.forwarder} onChange={(v) => update('logistics', 'forwarder', v)} />
              <Field label="箱号" english="Container No." value={order.logistics.containerNo} onChange={(v) => update('logistics', 'containerNo', v)} />
              <Field label="铅封号" english="Seal No." value={order.logistics.sealNo} onChange={(v) => update('logistics', 'sealNo', v)} />
              <Field label="包装类型" english="Package Type" value={order.logistics.packageType} onChange={(v) => update('logistics', 'packageType', v)} options={PACKAGE_TYPES} placeholder="未填写" />
              <Field label="提单类型" english="B/L Type" value={order.logistics.blType} onChange={(v) => update('logistics', 'blType', v)} />
              <Field label="运费条款" english="Freight Terms" value={order.logistics.freightTerms} onChange={(v) => update('logistics', 'freightTerms', v)} options={['Prepaid', 'Collect']} placeholder="未填写" />
            </Grid>
            <Grid columns={1}>
              <Field label="唛头" english="Shipping Marks" type="textarea" rows={3} value={order.logistics.shippingMarks} onChange={(v) => update('logistics', 'shippingMarks', v)} />
              <Field label="特殊要求" english="Special Instructions" type="textarea" rows={2} value={order.logistics.specialInstructions} onChange={(v) => update('logistics', 'specialInstructions', v)} />
            </Grid>

            <div className="td-subhead"><span>费用 Charges</span></div>
            <Grid columns={3}>
              <Field label="运费" english={`Freight (${currency})`} type="number" value={order.logistics.freight} onChange={(v) => update('logistics', 'freight', v)} />
              <Field label="保险费" english={`Insurance (${currency})`} type="number" value={order.logistics.insurance} onChange={(v) => update('logistics', 'insurance', v)} />
              <div className="td-checks">
                <Checkbox label="运费计入发票总额" checked={order.logistics.freightIncluded} onChange={(v) => update('logistics', 'freightIncluded', v)} />
                <Checkbox label="保险费计入发票总额" checked={order.logistics.insuranceIncluded} onChange={(v) => update('logistics', 'insuranceIncluded', v)} />
              </div>
            </Grid>
            <p className="td-tip">不同 Incoterms 的费用责任不同：费用默认单独列示、不计入发票金额，需要计入时请手动勾选。</p>
          </Section>

          <Section number="06" title="包装明细" subtitle={`${order.packages.length} 个包装单元 · CBM 自动计算`}>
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

          <Section number="07" title="合同条款" subtitle="Sales Contract Clauses">
            <Grid columns={2}>
              <Field label="包装要求" english="Packing" type="textarea" value={order.terms.packing} onChange={(v) => updateTerm('packing', v)} wide />
              <Field label="单据要求" english="Shipping Documents" type="textarea" value={order.terms.shippingDocs} onChange={(v) => updateTerm('shippingDocs', v)} wide />
              <Field label="质量要求" english="Quality" type="textarea" value={order.terms.quality} onChange={(v) => updateTerm('quality', v)} wide />
              <Field label="检验条款" english="Inspection" type="textarea" value={order.terms.inspection} onChange={(v) => updateTerm('inspection', v)} wide />
              <Field label="不可抗力" english="Force Majeure" type="textarea" value={order.terms.forceMajeure} onChange={(v) => updateTerm('forceMajeure', v)} wide />
              <Field label="争议解决" english="Dispute Resolution" type="textarea" value={order.terms.dispute} onChange={(v) => updateTerm('dispute', v)} wide />
              <Field label="适用法律" english="Governing Law" type="textarea" rows={2} value={order.terms.governingLaw} onChange={(v) => updateTerm('governingLaw', v)} wide />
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

          <Section number="08" title="页眉与签发设置">
            <Grid columns={3}>
              <Field label="签字人" english="Authorized Signatory" value={order.settings.authorizedSignatory} onChange={(v) => updateSetting('authorizedSignatory', v)} />
              <Field label="原产地证形式" english="C/O Form" value={order.settings.coFormType} onChange={(v) => updateSetting('coFormType', v)} options={CO_FORM_TYPES} />
              <Field label="签发机构" english="Issuing Authority" value={order.settings.issuingAuthority} onChange={(v) => updateSetting('issuingAuthority', v)} />
              <Field label="页脚文字" english="Footer" value={order.settings.footerText} onChange={(v) => updateSetting('footerText', v)} wide />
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
            <p className="td-total">发票总额 · {currency}<strong>{amount(totals.invoiceTotal)}</strong></p>
            <dl className="td-summary">
              <div><dt>商品金额</dt><dd>{currency} {amount(totals.subtotal)}</dd></div>
              <div><dt>商品数量 / 箱数</dt><dd>{amount(totals.itemsQuantity, 0)} / {amount(totals.totalCartons, 0)}</dd></div>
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
            <h2 className="td-card-title">单证输出<span className="td-badge">{DOC_DEFINITIONS.length} 份 PDF</span></h2>
            <button
              type="button"
              className="td-btn td-btn--primary td-generate"
              onClick={handleGenerate}
              disabled={generating || !validation.canGenerate}
            >
              <Icon name="download" />
              {generating ? (progress || '正在生成…') : '生成六份 PDF'}
            </button>
            {!validation.canGenerate ? (
              <p className="td-tip td-tip--warn">先补齐 {validation.errors.length} 项必填数据，才能生成单证。</p>
            ) : null}
            {notice ? <p className="td-tip td-tip--warn">{notice}</p> : null}

            {stale ? (
              <p className="td-tip td-tip--warn">订单已修改，请重新生成后再预览或下载。</p>
            ) : outputs ? (
              <>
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
              <>
                <p className="td-tip"><Icon name="lock" /> 在浏览器本地生成，订单数据不上传。</p>
                <ul className="td-output-list">
                  {DOC_DEFINITIONS.map(({ key, label }) => (
                    <li key={key}>
                      <Icon name="file" />{label}
                      <span className="td-document-name">{documentNames[key]}</span>
                    </li>
                  ))}
                </ul>
              </>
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
