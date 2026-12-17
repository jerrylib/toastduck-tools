// 统一订单数据模型：六份单证全部从这里取值，不允许各自维护副本

let counter = 0
export const uid = () => {
  counter += 1
  return `k${Date.now().toString(36)}${counter.toString(36)}`
}

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CNY', 'JPY', 'AUD', 'CAD', 'HKD']
export const INCOTERMS = ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']
export const PAYMENT_TERMS = ['T/T', 'L/C', 'D/P', 'D/A', 'PayPal', 'Western Union']
export const SHIPPING_METHODS = ['Sea', 'Air', 'Express', 'Rail', 'Road']
export const PACKAGE_TYPES = ['Carton', 'Wooden Case', 'Pallet', 'Bag', 'Drum', 'Crate']
export const UNITS = ['PCS', 'SET', 'PAIR', 'CTN', 'KG', 'M', 'M2', 'ROLL']

export const CO_FORM_TYPES = ['CO (General)', 'FORM E', 'FORM A']

export const DEFAULT_TERMS = {
  packing:
    'Export standard cartons with neutral shipping marks, suitable for long-distance ocean transportation. Buyer\'s packing requirements, if any, shall be confirmed before production.',
  shippingDocs:
    'Full set of clean on board ocean Bill of Lading (3/3 original), commercial invoice, packing list, certificate of origin and shipping instructions.',
  quality:
    'Goods shall conform to the specification confirmed by both parties and be free from defects in material and workmanship.',
  inspection:
    'The Buyer shall inspect the goods within 7 days after arrival at destination. Any claim shall be raised in writing within 14 days after arrival, together with supporting evidence.',
  forceMajeure:
    'Neither party shall be liable for failure or delay in performance caused by events beyond its reasonable control, including but not limited to force majeure, government actions, epidemics, strikes, war or shortage of freight space.',
  dispute:
    'Any dispute arising out of or in connection with this contract shall first be settled through friendly negotiation. Failing such settlement within 30 days, the dispute shall be submitted to the court having jurisdiction at the Seller\'s place of business.',
  governingLaw:
    'This contract shall be governed by and construed in accordance with the laws of the People\'s Republic of China.',
}

export const emptyItem = () => ({
  id: uid(),
  sku: '',
  name: '',
  description: '',
  hsCode: '',
  brand: '',
  originCountry: 'China',
  quantity: '',
  unit: 'PCS',
  unitPrice: '',
  netWeightPerUnit: '',
})

export const emptyPackage = () => ({
  id: uid(),
  packageNo: '',
  packageType: 'Carton',
  sku: '',
  description: '',
  quantity: '',
  cartons: '1',
  netWeight: '',
  grossWeight: '',
  length: '',
  width: '',
  height: '',
})

export const emptyOrder = () => ({
  meta: {
    orderNo: '',
    contractNo: '',
    piNo: '',
    invoiceNo: '',
    packingListNo: '',
    orderDate: '',
    invoiceDate: '',
    piValidityDate: '',
    contractDate: '',
    deliveryDate: '',
    currency: 'USD',
    tradeTerms: 'FOB',
    incotermsVersion: 'Incoterms 2020',
    paymentTerms: 'T/T',
    originCountry: 'China',
    destinationCountry: '',
  },
  exporter: {
    companyName: '',
    address: '',
    contactPerson: '',
    telephone: '',
    email: '',
    taxId: '',
    bankName: '',
    bankAddress: '',
    accountName: '',
    accountNumber: '',
    swift: '',
  },
  importer: {
    companyName: '',
    address: '',
    contactPerson: '',
    telephone: '',
    email: '',
    taxId: '',
  },
  delivery: {
    consigneeSameAsBuyer: true,
    consigneeName: '',
    consigneeAddress: '',
    notifySameAsConsignee: true,
    notifyName: '',
    notifyAddress: '',
  },
  logistics: {
    method: 'Sea',
    portOfLoading: '',
    portOfDischarge: '',
    placeOfReceipt: '',
    placeOfDelivery: '',
    vessel: '',
    voyage: '',
    etd: '',
    eta: '',
    bookingNo: '',
    forwarder: '',
    containerNo: '',
    sealNo: '',
    shippingMarks: '',
    packageType: 'Carton',
    freight: '',
    insurance: '',
    freightIncluded: false,
    insuranceIncluded: false,
    freightTerms: 'Prepaid',
    blType: 'Original 3/3',
    specialInstructions: '',
  },
  items: [emptyItem()],
  packages: [emptyPackage()],
  terms: { ...DEFAULT_TERMS },
  settings: {
    logoDataUrl: '',
    logoFileName: '',
    footerText: '',
    coFormType: 'CO (General)',
    issuingAuthority: '',
    authorizedSignatory: '',
  },
})

// 导入 JSON 时按默认结构补齐，避免旧数据/缺字段把模板打崩
export const normalizeOrder = (raw) => {
  const base = emptyOrder()
  if (!raw || typeof raw !== 'object') return base
  const merged = { ...base }
  for (const key of Object.keys(base)) {
    const value = raw[key]
    if (key === 'items' || key === 'packages') {
      merged[key] = Array.isArray(value) && value.length
        ? value.map((row) => ({ ...(key === 'items' ? emptyItem() : emptyPackage()), ...row, id: row?.id || uid() }))
        : base[key]
    } else if (Array.isArray(value) || value === null || value === undefined) {
      merged[key] = base[key]
    } else if (typeof base[key] === 'object') {
      merged[key] = { ...base[key], ...value }
    } else {
      merged[key] = value
    }
  }
  return merged
}

export const orderFolderName = (order) => {
  const no = String(order?.meta?.orderNo || '').trim()
  return no || 'Untitled-Order'
}

export const sampleOrder = () => ({
  ...emptyOrder(),
  meta: {
    orderNo: 'Order-2026-001',
    contractNo: 'SC-2026-001',
    piNo: 'PI-2026-001',
    invoiceNo: 'INV-2026-001',
    packingListNo: 'PL-2026-001',
    orderDate: '2026-10-08',
    invoiceDate: '2026-10-20',
    piValidityDate: '2026-11-19',
    contractDate: '2026-10-08',
    deliveryDate: '2026-12-15',
    currency: 'USD',
    tradeTerms: 'FOB',
    incotermsVersion: 'Incoterms 2020',
    paymentTerms: 'T/T',
    originCountry: 'China',
    destinationCountry: 'Sweden',
  },
  exporter: {
    companyName: 'Toastduck Trading Co., Ltd.',
    address: 'Room 1808, Building B, Jinrong Street 66, Fuzhou 350001, Fujian, China',
    contactPerson: 'Mr. Chen Wei',
    telephone: '+86 591 8765 4321',
    email: 'sales@toastduck.example',
    taxId: '91350100MA2XXXXXXX',
    bankName: 'Bank of China, Fuzhou Branch',
    bankAddress: 'No. 136 Wusi Road, Fuzhou 350003, Fujian, China',
    accountName: 'Toastduck Trading Co., Ltd.',
    accountNumber: '4567 8901 2345 6789',
    swift: 'BKCHCNBJ73F',
  },
  importer: {
    companyName: 'Nordic Home Trading AB',
    address: 'Sveavagen 45, 111 34 Stockholm, Sweden',
    contactPerson: 'Ms. Anna Lindberg',
    telephone: '+46 8 123 456 78',
    email: 'purchase@nordichome.example',
    taxId: 'SE556789012301',
  },
  delivery: {
    consigneeSameAsBuyer: false,
    consigneeName: 'Nordic Home Trading AB - Gothenburg DC',
    consigneeAddress: 'Hamngatan 12, 411 06 Gothenburg, Sweden',
    notifySameAsConsignee: false,
    notifyName: 'Scanlog Freight AB',
    notifyAddress: 'Kajskjul 8, 411 06 Gothenburg, Sweden',
  },
  logistics: {
    method: 'Sea',
    portOfLoading: 'Fuzhou, China',
    portOfDischarge: 'Gothenburg, Sweden',
    placeOfReceipt: 'Fuzhou, China',
    placeOfDelivery: 'Gothenburg, Sweden',
    vessel: 'MSC ELOANE',
    voyage: 'V.2612W',
    etd: '2026-11-05',
    eta: '2026-12-12',
    bookingNo: 'MSC-2026-778899',
    forwarder: 'Scanlog Freight AB',
    containerNo: 'MSCU 7788123',
    sealNo: 'SEAL-0099821',
    shippingMarks: 'NORDIC HOME\nORDER 2026-001\nGOTHENBURG\nMADE IN CHINA',
    packageType: 'Carton',
    freight: '1850',
    insurance: '620',
    freightIncluded: false,
    insuranceIncluded: false,
    freightTerms: 'Prepaid',
    blType: 'Original 3/3',
    specialInstructions:
      'Please do not stack more than five cartons high. Keep the container dry and free from odor. Notify Scanlog Freight AB by email three days before vessel departure.',
  },
  items: [
    {
      ...emptyItem(),
      id: 'item-1',
      sku: 'TD-1001',
      name: 'Stainless Steel Vacuum Flask 500ml',
      description: 'Double-wall 18/8 stainless steel vacuum flask, 500ml, matte black body, leak-proof lid, retail gift box',
      hsCode: '961700',
      brand: 'ToastDuck',
      originCountry: 'China',
      quantity: '1200',
      unit: 'PCS',
      unitPrice: '2.35',
      netWeightPerUnit: '0.32',
    },
    {
      ...emptyItem(),
      id: 'item-2',
      sku: 'TD-2002',
      name: 'Bamboo Cutting Board 38x28cm',
      description: 'Natural bamboo cutting board, 38 x 28 x 1.8cm, oil-finished surface, shrink-wrapped with color sleeve',
      hsCode: '441919',
      brand: 'ToastDuck',
      originCountry: 'China',
      quantity: '800',
      unit: 'PCS',
      unitPrice: '4.80',
      netWeightPerUnit: '0.85',
    },
  ],
  packages: [
    {
      ...emptyPackage(),
      id: 'pkg-1',
      packageNo: '1-100',
      packageType: 'Carton',
      sku: 'TD-1001',
      description: 'Stainless Steel Vacuum Flask 500ml',
      quantity: '1200',
      cartons: '100',
      netWeight: '384',
      grossWeight: '412',
      length: '58',
      width: '38',
      height: '36',
    },
    {
      ...emptyPackage(),
      id: 'pkg-2',
      packageNo: '101-140',
      packageType: 'Carton',
      sku: 'TD-2002',
      description: 'Bamboo Cutting Board 38x28cm',
      quantity: '600',
      cartons: '40',
      netWeight: '510',
      grossWeight: '548',
      length: '42',
      width: '32',
      height: '30',
    },
    {
      ...emptyPackage(),
      id: 'pkg-3',
      packageNo: '141-167',
      packageType: 'Carton',
      sku: 'TD-2002',
      description: 'Bamboo Cutting Board 38x28cm',
      quantity: '200',
      cartons: '27',
      netWeight: '170',
      grossWeight: '184',
      length: '42',
      width: '32',
      height: '30',
    },
  ],
  settings: {
    ...emptyOrder().settings,
    footerText: 'Toastduck Trading Co., Ltd.  |  sales@toastduck.example  |  +86 591 8765 4321',
    coFormType: 'CO (General)',
    issuingAuthority: 'China Council for the Promotion of International Trade (CCPIT), Fujian Sub-Council',
    authorizedSignatory: 'Chen Wei',
  },
})
