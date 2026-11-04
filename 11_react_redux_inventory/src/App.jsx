import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab } from './features/preferences/preferencesSlice';
import { clearSelectedDetailProduct, clearEditValue } from './features/inventory/inventorySlice';
import Header from './components/layout/Header';
import NotificationContainer from './components/common/Notification';
import Dashboard from './components/dashboard/Dashboard';
import ProductList from './components/inventory/ProductList';
import ActivityHistory from './components/activity/ActivityHistory';
import Counter from './components/Counter';
import AddEditProductModal from './components/inventory/AddEditProductModal';
import StockManagementModal from './components/inventory/StockManagementModal';
import ProductDetailsModal from './components/inventory/ProductDetailsModal';
import ImportExportModal from './components/inventory/ImportExportModal';

const App = () => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.preferences.theme);
  const activeTab = useSelector((state) => state.preferences.activeTab);
  const editVal = useSelector((state) => state.inventory.editVal);
  const selectedDetailProduct = useSelector((state) => state.inventory.selectedDetailProduct);

  // Modal open states
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockTargetProduct, setStockTargetProduct] = useState(null);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [inventoryStockFilter, setInventoryStockFilter] = useState('ALL');

  const isAddModalOpen = isManualAddOpen || Boolean(editVal);

  // Sync theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleOpenStockAdjust = (product = null) => {
    setStockTargetProduct(product);
    setIsStockModalOpen(true);
  };

  const handleCloseStockModal = () => {
    setIsStockModalOpen(false);
    setStockTargetProduct(null);
  };

  const handleFilterLowStockFromDashboard = (status = 'LOW_STOCK') => {
    setInventoryStockFilter(status);
  };

  const handleCloseAddModal = () => {
    setIsManualAddOpen(false);
    if (editVal) {
      dispatch(clearEditValue());
    }
  };

  return (
    <div className="app-container">
      {/* SaaS App Header */}
      <Header
        onOpenAddModal={() => setIsManualAddOpen(true)}
      />

      {/* Main App Content Body */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard
            onOpenAddModal={() => setIsManualAddOpen(true)}
            onOpenStockModal={() => handleOpenStockAdjust(null)}
            onOpenExportModal={() => setIsImportExportOpen(true)}
            onNavigateToInventory={() => dispatch(setActiveTab('inventory'))}
            onFilterLowStock={handleFilterLowStockFromDashboard}
          />
        )}

        {activeTab === 'inventory' && (
          <ProductList
            onOpenAddModal={() => setIsManualAddOpen(true)}
            onOpenStockAdjust={handleOpenStockAdjust}
            externalStockFilter={inventoryStockFilter}
            onClearExternalFilter={() => setInventoryStockFilter('ALL')}
          />
        )}

        {activeTab === 'activity' && <ActivityHistory />}

        {activeTab === 'counter' && <Counter />}
      </main>

      {/* Global Modals */}
      {isAddModalOpen && (
        <AddEditProductModal
          key={editVal ? `edit-${editVal.id}` : 'new-prod'}
          isOpen={isAddModalOpen}
          onClose={handleCloseAddModal}
        />
      )}

      {isStockModalOpen && (
        <StockManagementModal
          key={stockTargetProduct ? `stock-${stockTargetProduct.id}` : 'stock-general'}
          isOpen={isStockModalOpen}
          onClose={handleCloseStockModal}
          targetProduct={stockTargetProduct}
        />
      )}

      <ProductDetailsModal
        isOpen={Boolean(selectedDetailProduct)}
        onClose={() => dispatch(clearSelectedDetailProduct())}
        onOpenStockAdjust={handleOpenStockAdjust}
        onOpenEdit={() => setIsManualAddOpen(true)}
      />

      <ImportExportModal
        isOpen={isImportExportOpen}
        onClose={() => setIsImportExportOpen(false)}
      />

      {/* Global Toast Notification System */}
      <NotificationContainer />
    </div>
  );
};

export default App;
