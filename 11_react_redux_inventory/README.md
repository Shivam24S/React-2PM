# StockMaster — Modern React & Redux Inventory Management System

A production-grade, modern SaaS-style Inventory Management System built with **React 19**, **Redux Toolkit**, **React Redux**, **Vite**, and modern responsive CSS.

---

## 🌟 Key Features

### 1. Modern SaaS UI & Responsive Design
- Clean, minimal, modern SaaS dashboard aesthetic.
- Light Mode and Dark Mode support with persistent preference saved to `localStorage`.
- Fully responsive layout across all device viewports (Mobile 320px–425px, Tablet 768px, Laptop 1024px, Desktop 1440px+).
- Accessible controls, smooth animations, subtle card shadows, and modern typography using the Inter font family.
- Real-time Toast Notifications with auto-dismissal for success, error, warning, and informational events.

### 2. Comprehensive Inventory Dashboard
- **Dynamic Real-Time Stat Cards**:
  1. **Total Products** (Catalog count)
  2. **Total Stock Quantity** (Total units across warehouse)
  3. **Total Inventory Value** ($\sum \text{Qty} \times \text{Purchase Price}$)
  4. **Low Stock Alert Count** (Products below minimum threshold)
  5. **Out of Stock Alert Count** (Products with quantity = 0)
  6. **Total Categories** (Unique active product categories)
  7. **Potential Selling Value** ($\sum \text{Qty} \times \text{Selling Price}$)
  8. **Estimated Gross Inventory Profit** ($\text{Selling Value} - \text{Inventory Value}$)
- **Interactive Data Visualizations (Recharts)**:
  - Inventory Distribution by Category (Donut / Pie Chart)
  - Stock Quantity by Product (Bar Chart of top stocked items)
  - Inventory Value by Category (Bar Chart of capital allocation)
  - Stock Health Overview (Healthy vs. Low vs. Out-of-Stock breakdown)
- **Recently Added Products Feed**: Instant inspection and status preview.
- **Stock Alert Banner**: Immediate restock shortcuts when items reach low or out-of-stock levels.

### 3. Advanced Product Management
- Supported fields:
  - Product ID (auto-generated)
  - Product Name
  - SKU / Product Code (unique validation)
  - Category
  - Quantity
  - Purchase Price / Cost Basis
  - Selling Price / Retail Price
  - Supplier Name
  - Minimum Stock Threshold (triggers low-stock indicators)
  - Product Description
  - Product Image URL (with graceful placeholder fallback)
  - Favorite toggle (`isFavorite`)
- **Add Product Form**:
  - Full client-side validation (no empty names, non-negative prices and quantities, duplicate SKU checks).
  - Pre-populates and calculates suggested retail prices based on cost margins.
- **Edit Product**:
  - Pre-populates all existing data, preserves original ID and creation timestamp.
- **Delete Product**:
  - Delete confirmation modal displaying the product name, preventing accidental removal.

### 4. Advanced Search, Filtering, and Sorting
- **Multi-Field Instant Search**: Product Name, SKU, Category, Supplier (case-insensitive).
- **Advanced Filters**:
  - Category dropdown filter.
  - Stock Status filter: All, In Stock, Low Stock, Out of Stock.
  - Price Range filter: Min Price & Max Price.
  - Quantity Range filter: Min Qty & Max Qty.
  - Supplier filter.
  - Favorites Only filter.
- **Multi-Parameter Sorting**:
  - Recently Added (Newest first)
  - Product Name (A–Z / Z–A)
  - Price (Low to High / High to Low)
  - Quantity (Low to High / High to Low)
  - Inventory Value (Highest to Lowest)
  - Product ID (Ascending / Descending)
- **Clear All Filters**: One-click reset returning search, filters, and pagination to default.

### 5. Dedicated Stock Management System
- Receive Stock (`Add`), Dispatch / Fulfill (`Remove`), and Inventory Count Reconciliation (`Set Exact`).
- Strict validation: Prevents negative stock and prevents removing more stock than available.
- Confirmation step displaying previous quantity $\to$ new quantity transition.
- Automatically updates dashboard stats, valuation, and logs audit trail.

### 6. Activity & Audit History Log
- Comprehensive tracking of:
  - Product Added
  - Product Updated
  - Product Deleted
  - Stock Increased
  - Stock Decreased
  - Stock Adjusted
  - Bulk Operations & Imports
- Records: Activity ID, Product Name, Action Type, Previous Qty, New Qty, Change ($\pm\text{units}$), Timestamp, and Description.
- Search and filter activities by type.
- Persisted in `localStorage`.

### 7. Product Details Modal / Drawer
- Deep inspection of any product:
  - Product Image, Name, SKU (with one-click copy button), Category, Supplier.
  - Stock Health status badge.
  - Financial breakdown: Cost vs. Selling Price, Unit Margin %, Inventory Valuation, Potential Retail Revenue, and Gross Profit.
  - Created and Updated timestamps.
  - In-place action shortcuts: "Adjust Stock", "Edit Product", "Favorite".

### 8. Data Persistence (localStorage)
- Persists:
  - Products catalog (`inventory_app_products_v2`)
  - Activity audit log (`inventory_app_activities_v2`)
  - Theme preference (`inventory_app_theme`)
  - Table vs. Grid view mode (`inventory_app_view_mode`)
- Automatic store subscription persistence without cluttering UI components.
- Safe error handling and graceful fallback if data is corrupted.
- Initial seed data is not overwritten on page refresh.

### 9. Import and Export System
- **Export**:
  - Export entire or filtered catalog to **CSV** (RFC4180 standard spreadsheet format).
  - Export to **JSON** (structured schema for backups).
  - Export selected items via Bulk Actions.
- **Import**:
  - Import from **CSV** and **JSON** files.
  - Schema validation: flags invalid rows, negative numbers, missing fields, or duplicate SKUs.
  - Live Import Preview: displays valid records ready vs. invalid records skipped.
  - Choice between **Append** (merging new products) or **Replace** existing inventory.

### 10. Table, Grid View, and Pagination
- Dual view toggle:
  - **Table View**: Dense spreadsheet format with sortable headers, badges, and sticky controls.
  - **Grid / Card View**: Visual product cards with imagery and quick actions, ideal for touch and mobile devices.
- Pagination:
  - Configurable page size: 5, 10, 20, 50 rows per page.
  - Page navigation controls with record indicators ("Showing 1 to 10 of 42 products").

### 11. Bulk Actions & Favorites
- Multi-row selection checkboxes.
- Bulk Delete with confirmation modal.
- Bulk Category update.
- Bulk Export (CSV / JSON).
- Product Favorites with dedicated filter.

### 12. Counter Demo
- Kept fully functional under the **Counter Demo** navigation tab to demonstrate parallel Redux slice management alongside inventory operations.

---

## 🛠️ Technology Stack

- **React 19** (`react`, `react-dom`)
- **Redux Toolkit** (`@reduxjs/toolkit`)
- **React Redux** (`react-redux`)
- **Recharts** (`recharts` 3D & responsive SVG data visualization)
- **Lucide React** (`lucide-react` modern icons)
- **Vite 8** (`vite`)
- **Oxlint** (`oxlint` fast linter)

---

## 📂 Project Architecture

```text
src/
├── app/
│   └── store.js                        # Redux store with persistence subscription
├── components/
│   ├── common/
│   │   ├── Badge.jsx                   # Stock health & category badges
│   │   ├── Button.jsx                  # Reusable button with variants & sizes
│   │   ├── Modal.jsx                   # Accessible modal dialog with keyboard navigation
│   │   ├── Notification.jsx            # Toast notifications container & items
│   │   └── StatCard.jsx                # Metric card with icons and trends
│   ├── dashboard/
│   │   ├── Dashboard.jsx               # Dashboard section (hero, alerts, recents)
│   │   ├── InventoryCharts.jsx         # Recharts category, stock, and health charts
│   │   └── StatsCards.jsx              # 6 primary stat cards + profit highlights
│   ├── inventory/
│   │   ├── AddEditProductModal.jsx     # Add & edit product form modal with validation
│   │   ├── BulkActionsBar.jsx          # Bulk selection, delete, category edit, export
│   │   ├── ImportExportModal.jsx       # CSV/JSON export and import preview
│   │   ├── ProductCard.jsx             # Grid view card representation
│   │   ├── ProductDetailsModal.jsx     # Rich inspection modal with financial metrics
│   │   ├── ProductFilters.jsx          # Search, filters, sort, and view switcher
│   │   ├── ProductList.jsx             # Main inventory table & grid with pagination
│   │   └── StockManagementModal.jsx    # Add, remove, set stock with audit reasons
│   ├── activity/
│   │   └── ActivityHistory.jsx         # Audit log with search and type filters
│   ├── layout/
│   │   └── Header.jsx                  # Header with brand, nav tabs, theme toggle
│   ├── Add.jsx                         # Compatible quick add form
│   ├── Counter.jsx                     # Interactive Redux counter demo
│   ├── InventoryStats.jsx              # Compatible stats component
│   └── List.jsx                        # Compatible list component
├── features/
│   ├── activity/
│   │   └── activitySlice.js            # Audit activity log state & actions
│   ├── counter/
│   │   └── counterSlice.js             # Counter state & actions
│   ├── inventory/
│   │   └── inventorySlice.js           # Core inventory slice (CRUD, stock, bulk, import)
│   └── preferences/
│       └── preferencesSlice.js         # Theme, active tab, view mode, toast alerts
├── utils/
│   ├── calculations.js                 # Dynamic calculations for stats, health, profit
│   ├── exportUtils.js                  # CSV & JSON file generators and downloads
│   ├── importUtils.js                  # CSV & JSON parsers, schema validation
│   ├── storage.js                      # Safe localStorage load/save/remove
│   └── validation.js                   # Product and stock adjustment validators
├── styles/
│   ├── dashboard.css                   # Hero, stats grid, valuation cards, charts
│   ├── global.css                      # Resets, typography, modals, forms, toasts
│   ├── inventory.css                   # Tables, cards, badges, bulk bar, pagination
│   ├── responsive.css                  # Breakpoints for mobile, tablet, laptop, desktop
│   └── variables.css                   # Light & dark theme CSS tokens
├── App.jsx                             # Main application coordinator
├── index.css                           # Master stylesheet importing module styles
└── main.jsx                            # React root & Redux Provider
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Run Lint Checks
```bash
npm run lint
```

### 4. Build for Production
```bash
npm run build
```

---

## 🧪 Verification & Testing

All features and operations have been verified:
1. Product CRUD (Add, Edit, Delete with validation and confirmations)
2. Search, multi-criteria filtering, and sorting
3. Stock adjustments (Add, Remove, Set) with boundary prevention
4. Dynamic dashboard metrics and Recharts visualizations
5. LocalStorage persistence across reloads
6. CSV and JSON Export & Import with schema validation preview
7. Table & Grid view switching with multi-size pagination (5, 10, 20, 50)
8. Bulk delete, bulk category updates, and product favorites
9. Light and Dark mode theme toggling
10. Oxlint passes with **0 errors and 0 warnings**
11. Production build generates optimized chunks without warnings.
