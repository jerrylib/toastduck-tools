import { Field, Grid } from './FormControls'
import { amount, volume } from '../../lib/tradeDocs/format'
import { PACKAGE_TYPES, UNITS } from '../../lib/tradeDocs/model'

export function ItemsEditor({ items, currency, onUpdate, onAdd, onRemove }) {
  return (
    <div className="td-rows">
      {items.map((item, index) => (
        <article className="td-row-card" key={item.id}>
          <header className="td-row-head">
            <span className="td-row-index">
              #{index + 1}
              {item.sku ? ` · ${item.sku}` : ''}
            </span>
            <span className="td-row-amount">{currency} {amount(item.lineTotal)}</span>
            <button type="button" className="td-row-remove" onClick={() => onRemove(item.id)}>删除</button>
          </header>

          <Grid columns={4}>
            <Field label="SKU / 产品编码" value={item.sku} onChange={(v) => onUpdate(item.id, 'sku', v)} />
            <Field label="HS Code 海关编码" value={item.hsCode} onChange={(v) => onUpdate(item.id, 'hsCode', v)} />
            <Field label="Manufacturer / Brand 品牌" value={item.brand} onChange={(v) => onUpdate(item.id, 'brand', v)} />
            <Field label="Country of Origin 原产国" value={item.originCountry} onChange={(v) => onUpdate(item.id, 'originCountry', v)} />
            <Field label="Product Name 商品名称" value={item.name} onChange={(v) => onUpdate(item.id, 'name', v)} wide />
            <Field
              label="Product Description 商品描述"
              type="textarea"
              rows={2}
              value={item.description}
              onChange={(v) => onUpdate(item.id, 'description', v)}
              wide
            />
            <Field label="Quantity 数量" type="number" value={item.quantity} onChange={(v) => onUpdate(item.id, 'quantity', v)} />
            <Field label="Unit 单位" value={item.unit} onChange={(v) => onUpdate(item.id, 'unit', v)} options={UNITS} />
            <Field label={`Unit Price (${currency}) 单价`} type="number" value={item.unitPrice} onChange={(v) => onUpdate(item.id, 'unitPrice', v)} />
            <Field label="Net Weight / Unit (KGS) 单件净重" type="number" value={item.netWeightPerUnit} onChange={(v) => onUpdate(item.id, 'netWeightPerUnit', v)} />
          </Grid>
        </article>
      ))}
      <button type="button" className="td-add-btn" onClick={onAdd}>+ 添加商品</button>
    </div>
  )
}

export function PackagesEditor({ packages, onUpdate, onAdd, onRemove }) {
  return (
    <div className="td-rows">
      {packages.map((pkg, index) => (
        <article className="td-row-card" key={pkg.id}>
          <header className="td-row-head">
            <span className="td-row-index">包装 #{index + 1}{pkg.packageNo ? ` · ${pkg.packageNo}` : ''}</span>
            <span className="td-row-amount">{volume(pkg.cbm)} CBM</span>
            <button type="button" className="td-row-remove" onClick={() => onRemove(pkg.id)}>删除</button>
          </header>

          <Grid columns={4}>
            <Field label="Package No. 包装编号" value={pkg.packageNo} onChange={(v) => onUpdate(pkg.id, 'packageNo', v)} />
            <Field label="Package Type 包装类型" value={pkg.packageType} onChange={(v) => onUpdate(pkg.id, 'packageType', v)} options={PACKAGE_TYPES} />
            <Field label="Product SKU 商品 SKU" value={pkg.sku} onChange={(v) => onUpdate(pkg.id, 'sku', v)} />
            <Field label="Cartons 件数" type="number" value={pkg.cartons} onChange={(v) => onUpdate(pkg.id, 'cartons', v)} />
            <Field label="Quantity 装箱数量" type="number" value={pkg.quantity} onChange={(v) => onUpdate(pkg.id, 'quantity', v)} />
            <Field label="Net Weight (KGS) 净重" type="number" value={pkg.netWeight} onChange={(v) => onUpdate(pkg.id, 'netWeight', v)} />
            <Field label="Gross Weight (KGS) 毛重" type="number" value={pkg.grossWeight} onChange={(v) => onUpdate(pkg.id, 'grossWeight', v)} />
            <Field label="CBM 体积" value={volume(pkg.cbm)} onChange={() => {}} disabled />
            <Field label="Length (cm) 长" type="number" value={pkg.length} onChange={(v) => onUpdate(pkg.id, 'length', v)} />
            <Field label="Width (cm) 宽" type="number" value={pkg.width} onChange={(v) => onUpdate(pkg.id, 'width', v)} />
            <Field label="Height (cm) 高" type="number" value={pkg.height} onChange={(v) => onUpdate(pkg.id, 'height', v)} />
            <Field label="Product Description 描述" value={pkg.description} onChange={(v) => onUpdate(pkg.id, 'description', v)} wide />
          </Grid>
        </article>
      ))}
      <button type="button" className="td-add-btn" onClick={onAdd}>+ 添加包装单元</button>
    </div>
  )
}
