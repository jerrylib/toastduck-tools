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
            <Field label="产品编码" english="SKU" value={item.sku} onChange={(v) => onUpdate(item.id, 'sku', v)} />
            <Field label="海关编码" english="HS Code" value={item.hsCode} onChange={(v) => onUpdate(item.id, 'hsCode', v)} />
            <Field label="品牌" english="Manufacturer / Brand" value={item.brand} onChange={(v) => onUpdate(item.id, 'brand', v)} />
            <Field label="原产国" english="Country of Origin" value={item.originCountry} onChange={(v) => onUpdate(item.id, 'originCountry', v)} />
            <Field label="商品名称" english="Product Name" value={item.name} onChange={(v) => onUpdate(item.id, 'name', v)} wide />
            <Field
              label="商品描述" english="Product Description"
              type="textarea"
              rows={2}
              value={item.description}
              onChange={(v) => onUpdate(item.id, 'description', v)}
              wide
            />
            <Field label="数量" english="Quantity" type="number" value={item.quantity} onChange={(v) => onUpdate(item.id, 'quantity', v)} />
            <Field label="单位" english="Unit" value={item.unit} onChange={(v) => onUpdate(item.id, 'unit', v)} options={UNITS} />
            <Field label="单价" english={`Unit Price (${currency})`} type="number" value={item.unitPrice} onChange={(v) => onUpdate(item.id, 'unitPrice', v)} />
            <Field label="单件净重" english="Net Weight / Unit (KGS)" type="number" value={item.netWeightPerUnit} onChange={(v) => onUpdate(item.id, 'netWeightPerUnit', v)} />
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
            <Field label="包装编号" english="Package No." value={pkg.packageNo} onChange={(v) => onUpdate(pkg.id, 'packageNo', v)} />
            <Field label="包装类型" english="Package Type" value={pkg.packageType} onChange={(v) => onUpdate(pkg.id, 'packageType', v)} options={PACKAGE_TYPES} />
            <Field label="商品" english="SKU" english="Product SKU" value={pkg.sku} onChange={(v) => onUpdate(pkg.id, 'sku', v)} />
            <Field label="件数" english="Cartons" type="number" value={pkg.cartons} onChange={(v) => onUpdate(pkg.id, 'cartons', v)} />
            <Field label="装箱数量" english="Quantity" type="number" value={pkg.quantity} onChange={(v) => onUpdate(pkg.id, 'quantity', v)} />
            <Field label="净重" english="Net Weight (KGS)" type="number" value={pkg.netWeight} onChange={(v) => onUpdate(pkg.id, 'netWeight', v)} />
            <Field label="毛重" english="Gross Weight (KGS)" type="number" value={pkg.grossWeight} onChange={(v) => onUpdate(pkg.id, 'grossWeight', v)} />
            <Field label="体积" english="CBM" value={volume(pkg.cbm)} onChange={() => {}} disabled />
            <Field label="长" english="Length (cm)" type="number" value={pkg.length} onChange={(v) => onUpdate(pkg.id, 'length', v)} />
            <Field label="宽" english="Width (cm)" type="number" value={pkg.width} onChange={(v) => onUpdate(pkg.id, 'width', v)} />
            <Field label="高" english="Height (cm)" type="number" value={pkg.height} onChange={(v) => onUpdate(pkg.id, 'height', v)} />
            <Field label="描述" english="Product Description" value={pkg.description} onChange={(v) => onUpdate(pkg.id, 'description', v)} wide />
          </Grid>
        </article>
      ))}
      <button type="button" className="td-add-btn" onClick={onAdd}>+ 添加包装单元</button>
    </div>
  )
}
