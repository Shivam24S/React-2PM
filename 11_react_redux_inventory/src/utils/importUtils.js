// Import Parsing and Validation Utilities for CSV and JSON

/**
 * Robust CSV parser handling quoted fields, commas, and newlines
 * @param {string} text
 * @returns {Array<Array<string>>}
 */
export const parseCsvText = (text) => {
  const lines = [];
  let row = [''];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (c === '"') {
      if (inQuotes && next === '"') {
        // Escaped double quote
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      // If row has content
      if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
        lines.push(row);
      }
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }

  if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
    lines.push(row);
  }

  return lines;
};

/**
 * Validate and process raw records for import
 * @param {Array<Object>} rawRecords
 * @param {Array<Object>} existingProducts
 * @returns {{ validRecords: Array<Object>, invalidRecords: Array<Object>, totalCount: number }}
 */
export const processImportRecords = (rawRecords, existingProducts = []) => {
  const validRecords = [];
  const invalidRecords = [];
  const seenSkus = new Set(
    existingProducts
      .filter((p) => p.sku)
      .map((p) => String(p.sku).trim().toUpperCase())
  );
  const seenIds = new Set(existingProducts.map((p) => String(p.id)));

  rawRecords.forEach((raw, idx) => {
    const rowNum = idx + 1;
    const errors = [];

    const name = raw.name ? String(raw.name).trim() : '';
    if (!name) {
      errors.push('Missing or empty product name');
    }

    const category = raw.category ? String(raw.category).trim() : 'General';

    const qty = Number(raw.qty !== undefined ? raw.qty : raw.quantity);
    if (isNaN(qty)) {
      errors.push('Quantity must be a valid number');
    } else if (qty < 0) {
      errors.push('Quantity cannot be negative');
    }

    const rawPrice = raw.purchasePrice !== undefined && raw.purchasePrice !== ''
      ? raw.purchasePrice
      : (raw.price !== undefined ? raw.price : '');
    const purchasePrice = Number(rawPrice);
    if (rawPrice === '' || isNaN(purchasePrice)) {
      errors.push('Purchase price must be a valid number');
    } else if (purchasePrice < 0) {
      errors.push('Purchase price cannot be negative');
    }

    let sellingPrice = Number(raw.sellingPrice);
    if (isNaN(sellingPrice) || sellingPrice <= 0) {
      sellingPrice = Math.round(purchasePrice * 1.25);
    }

    let minStock = Number(raw.minStock || raw.minimumStock || raw.minStockLevel);
    if (isNaN(minStock) || minStock < 0) {
      minStock = 5;
    }

    // SKU generation / validation
    let sku = raw.sku ? String(raw.sku).trim().toUpperCase() : '';
    if (!sku) {
      const cleanPrefix = name.replace(/[^A-Za-z0-9]/g, '').substring(0, 4).toUpperCase() || 'ITEM';
      sku = `SKU-${cleanPrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    if (seenSkus.has(sku)) {
      errors.push(`Duplicate SKU "${sku}" detected`);
    }

    if (errors.length > 0) {
      invalidRecords.push({
        rowNumber: rowNum,
        raw,
        errors,
      });
    } else {
      seenSkus.add(sku);

      let id = raw.id;
      if (!id || seenIds.has(String(id))) {
        id = Date.now() + idx + Math.floor(Math.random() * 100);
      }
      seenIds.add(String(id));

      validRecords.push({
        id,
        name,
        category,
        qty: Math.floor(qty),
        price: purchasePrice, // backward compatibility
        purchasePrice,
        sellingPrice,
        sku,
        supplier: raw.supplier ? String(raw.supplier).trim() : 'Default Supplier',
        minStock,
        description: raw.description ? String(raw.description).trim() : '',
        imageUrl: raw.imageUrl || raw.image || '',
        isFavorite: Boolean(raw.isFavorite),
        createdAt: raw.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  });

  return {
    validRecords,
    invalidRecords,
    totalCount: rawRecords.length,
  };
};

/**
 * Parse CSV file content to raw records array
 * @param {string} csvText
 * @returns {Array<Object>}
 */
export const parseCsvToRecords = (csvText) => {
  const lines = parseCsvText(csvText);
  if (lines.length < 2) return [];

  const rawHeaders = lines[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, ''));
  const headerMap = {};

  rawHeaders.forEach((h, idx) => {
    if (h.includes('name')) headerMap['name'] = idx;
    else if (h.includes('sku')) headerMap['sku'] = idx;
    else if (h.includes('cat')) headerMap['category'] = idx;
    else if (h.includes('qty') || h.includes('quant')) headerMap['qty'] = idx;
    else if (h.includes('purchase') || h.includes('cost') || h === 'price') headerMap['purchasePrice'] = idx;
    else if (h.includes('sell') || h.includes('retail')) headerMap['sellingPrice'] = idx;
    else if (h.includes('supp')) headerMap['supplier'] = idx;
    else if (h.includes('min') || h.includes('thresh')) headerMap['minStock'] = idx;
    else if (h.includes('desc')) headerMap['description'] = idx;
    else if (h.includes('id')) headerMap['id'] = idx;
  });

  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    if (row.length === 0 || (row.length === 1 && !row[0].trim())) continue;

    const item = {
      name: headerMap.name !== undefined ? row[headerMap.name] : row[1],
      sku: headerMap.sku !== undefined ? row[headerMap.sku] : row[2],
      category: headerMap.category !== undefined ? row[headerMap.category] : row[3],
      qty: headerMap.qty !== undefined ? row[headerMap.qty] : row[4],
      purchasePrice: headerMap.purchasePrice !== undefined ? row[headerMap.purchasePrice] : row[5],
      sellingPrice: headerMap.sellingPrice !== undefined ? row[headerMap.sellingPrice] : row[6],
      supplier: headerMap.supplier !== undefined ? row[headerMap.supplier] : row[8],
      minStock: headerMap.minStock !== undefined ? row[headerMap.minStock] : row[9],
      description: headerMap.description !== undefined ? row[headerMap.description] : row[10],
      id: headerMap.id !== undefined ? row[headerMap.id] : undefined,
    };
    records.push(item);
  }

  return records;
};

/**
 * Parse JSON text to raw records array
 * @param {string} jsonText
 * @returns {Array<Object>}
 */
export const parseJsonToRecords = (jsonText) => {
  const parsed = JSON.parse(jsonText);
  if (Array.isArray(parsed)) {
    return parsed;
  }
  if (parsed && Array.isArray(parsed.products)) {
    return parsed.products;
  }
  if (parsed && typeof parsed === 'object') {
    return [parsed];
  }
  return [];
};
