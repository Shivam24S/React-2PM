import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { importProducts } from '../../features/inventory/inventorySlice';
import { logActivity } from '../../features/activity/activitySlice';
import { addNotification } from '../../features/preferences/preferencesSlice';
import { exportToCsv, exportToJson } from '../../utils/exportUtils';
import {
  parseCsvToRecords,
  parseJsonToRecords,
  processImportRecords,
} from '../../utils/importUtils';
import Modal from '../common/Modal';
import Button from '../common/Button';
import {
  Download,
  Upload,
  FileText,
  FileJson,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const ImportExportModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.inventory.products);

  const [activeTab, setActiveTab] = useState('export'); // 'export' | 'import'
  const [importMode, setImportMode] = useState('append'); // 'append' | 'replace'
  const [parsedData, setParsedData] = useState(null); // { validRecords, invalidRecords, totalCount }
  const [fileError, setFileError] = useState('');
  const [fileName, setFileName] = useState('');

  const handleExport = (type) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    if (type === 'csv') {
      exportToCsv(products, `inventory_${timestamp}.csv`);
    } else {
      exportToJson(products, `inventory_${timestamp}.json`);
    }

    dispatch(
      addNotification({
        type: 'success',
        title: 'Export Generated',
        message: `Inventory successfully exported as ${type.toUpperCase()}.`,
      })
    );
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileError('');
    setParsedData(null);

    const isCsv = file.name.endsWith('.csv');
    const isJson = file.name.endsWith('.json');

    if (!isCsv && !isJson) {
      setFileError('Please upload a valid .csv or .json file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        let rawList = [];

        if (isCsv) {
          rawList = parseCsvToRecords(text);
        } else {
          rawList = parseJsonToRecords(text);
        }

        if (!rawList || rawList.length === 0) {
          setFileError('No product entries found in the uploaded file.');
          return;
        }

        const processed = processImportRecords(rawList, products);
        setParsedData(processed);
      } catch (err) {
        setFileError(`Failed to parse file: ${err.message}`);
      }
    };

    reader.onerror = () => {
      setFileError('Failed to read file from disk.');
    };

    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!parsedData || parsedData.validRecords.length === 0) return;

    dispatch(
      importProducts({
        products: parsedData.validRecords,
        mode: importMode,
      })
    );

    dispatch(
      logActivity({
        type: 'Imported Products',
        description: `Imported ${parsedData.validRecords.length} items (${importMode} mode) from ${fileName}`,
      })
    );

    dispatch(
      addNotification({
        type: 'success',
        title: 'Import Successful',
        message: `Imported ${parsedData.validRecords.length} products into inventory.`,
      })
    );

    handleClose();
  };

  const handleClose = () => {
    setParsedData(null);
    setFileError('');
    setFileName('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      icon={<Download size={20} color="#4f46e5" />}
      title="Data Center: Import & Export"
      subtitle="Backup your inventory or import batch catalogs from CSV and JSON spreadsheets."
      footer={
        activeTab === 'import' && parsedData?.validRecords.length > 0 ? (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmImport}>
              Confirm Import ({parsedData.validRecords.length} Products)
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        )
      }
    >
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button
          type="button"
          className={`btn ${activeTab === 'export' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('export')}
        >
          <Download size={16} /> Export Inventory
        </button>
        <button
          type="button"
          className={`btn ${activeTab === 'import' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('import')}
        >
          <Upload size={16} /> Import Inventory
        </button>
      </div>

      {activeTab === 'export' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Export your entire active catalog of <strong>{products.length}</strong> products with all
            prices, stock counts, SKUs, and categories.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                backgroundColor: 'var(--bg-surface-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <FileText size={20} color="#10b981" />
                <span>Export as CSV</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                Compatible with Microsoft Excel, Google Sheets, and ERP spreadsheet tools.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={<Download size={14} />}
                onClick={() => handleExport('csv')}
              >
                Download CSV
              </Button>
            </div>

            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                backgroundColor: 'var(--bg-surface-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <FileJson size={20} color="#6366f1" />
                <span>Export as JSON</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                Structured JSON schema suitable for programmatic backup and API ingestion.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={<Download size={14} />}
                onClick={() => handleExport('json')}
              >
                Download JSON
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* File Upload Box */}
          <div
            style={{
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '2rem 1rem',
              textAlign: 'center',
              backgroundColor: 'var(--bg-surface-secondary)',
              cursor: 'pointer',
            }}
            onClick={() => document.getElementById('inventory-file-input')?.click()}
          >
            <input
              id="inventory-file-input"
              type="file"
              accept=".csv,.json"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            <div style={{ width: 44, height: 44, margin: '0 auto 0.75rem', borderRadius: '50%', backgroundColor: 'var(--primary-50)', color: 'var(--primary-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={20} />
            </div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
              {fileName ? fileName : 'Click to select CSV or JSON file'}
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Supports standard CSV format and JSON catalogs.
            </p>
          </div>

          {fileError && (
            <div className="alert-banner alert-banner-warning" style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-bg)' }}>
              <AlertTriangle size={18} /> {fileError}
            </div>
          )}

          {/* Import mode selector */}
          {parsedData && (
            <>
              <div className="form-group">
                <label className="form-label">Import Behavior</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                    />
                    <span>Append to existing inventory (preserve existing products)</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="importMode"
                      value="replace"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    <span style={{ color: 'var(--danger)' }}>Replace existing inventory</span>
                  </label>
                </div>
              </div>

              {/* Validation Summary */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--success-bg)',
                    border: '1px solid var(--success-border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <CheckCircle2 size={18} color="var(--success)" />
                  <div>
                    <strong style={{ color: 'var(--success-text)' }}>
                      {parsedData.validRecords.length}
                    </strong>{' '}
                    Valid Records Ready
                  </div>
                </div>

                <div
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: parsedData.invalidRecords.length > 0 ? 'var(--danger-bg)' : 'var(--bg-surface-secondary)',
                    border: `1px solid ${parsedData.invalidRecords.length > 0 ? 'var(--danger-border)' : 'var(--border-color)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <AlertTriangle
                    size={18}
                    color={parsedData.invalidRecords.length > 0 ? 'var(--danger)' : 'var(--text-muted)'}
                  />
                  <div>
                    <strong>{parsedData.invalidRecords.length}</strong> Invalid Records Skipped
                  </div>
                </div>
              </div>

              {/* Invalid Records Details */}
              {parsedData.invalidRecords.length > 0 && (
                <div style={{ maxHeight: 120, overflowY: 'auto', fontSize: '0.775rem', color: 'var(--danger)' }}>
                  <strong>Errors detected:</strong>
                  <ul style={{ paddingLeft: '1.25rem', marginTop: '4px' }}>
                    {parsedData.invalidRecords.map((inv, i) => (
                      <li key={i}>
                        Row {inv.rowNumber}: {inv.errors.join(', ')}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Preview Table */}
              <div style={{ maxHeight: 200, overflowY: 'auto' }} className="table-responsive">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>SKU</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedData.validRecords.slice(0, 10).map((p, idx) => (
                      <tr key={idx}>
                        <td>{p.name}</td>
                        <td>{p.sku}</td>
                        <td>{p.qty}</td>
                        <td>{p.purchasePrice}</td>
                        <td>{p.category}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedData.validRecords.length > 10 && (
                <span className="form-help">
                  Showing first 10 of {parsedData.validRecords.length} items to be imported.
                </span>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
};

export default ImportExportModal;
