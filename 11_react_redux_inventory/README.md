# React Redux Inventory

A small inventory management application built with React and Redux Toolkit. It
provides a form for adding and editing products and a table for searching,
sorting, and deleting them.

## Features

- Add products with a name, quantity, price, and category.
- Edit an existing product from the inventory table.
- Delete products from the Redux store.
- Search products by name.
- Sort products by:
  - ID, ascending or descending
  - Price, ascending or descending
  - Quantity, ascending or descending
- Reset the search and sorting controls.
- Includes a separate Redux counter example that can be enabled in
  `src/App.jsx`.

## Technology

- [React](https://react.dev/) 19
- [React DOM](https://react.dev/reference/react-dom) 19
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Redux](https://react-redux.js.org/)
- [Vite](https://vite.dev/)
- [Oxlint](https://oxc.rs/docs/guide/usage/linter)

## Prerequisites

- Node.js 18 or newer
- npm

## Getting started

From the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually
`http://localhost:5173`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run Oxlint against the project. |

## How to use the application

### Add a product

1. Enter a product name.
2. Enter its quantity.
3. Enter its price.
4. Enter its category.
5. Select **add**.

All four fields are required. Newly added products receive an ID generated
from the current timestamp.

### Edit a product

Select **Edit** beside a product. The form is populated with that product's
values. Change the fields and select **update** to save the changes.

### Search and sort

Type part or all of a product name in the search field. Use the sorting
dropdown to order the filtered results by ID, price, or quantity. Select
**clear all filter** to clear the search and restore the default ascending
sort.

## Project structure

```text
src/
├── components/
│   ├── Add.jsx          # Add and edit product form
│   ├── Counter.jsx      # Optional Redux counter example
│   └── List.jsx         # Searchable and sortable inventory table
├── features/
│   ├── counterSlice.js  # Counter state and actions
│   └── inventorySlice.js # Product state and CRUD actions
├── store/
│   └── store.js         # Configures the Redux store
├── App.jsx              # Composes the application components
├── index.css            # Global styles
└── main.jsx             # React entry point and Redux Provider
```

## Redux state

The store has two slices:

```js
{
  counter: {
    count: 1
  },
  inventory: {
    products: [],
    editVal: null
  }
}
```

The inventory slice exposes these actions:

- `add(product)` adds a product to the list.
- `deleteProduct(id)` removes a product by ID.
- `setEditValue(id)` selects a product for editing.
- `updateProduct(product)` replaces the selected product.

The application starts with five sample products defined in
`src/features/inventorySlice.js`.

## Data persistence

Inventory data is stored only in Redux memory. It is not connected to an API
and is not persisted to local storage, so refreshing the browser restores the
initial sample products.

## Enabling the counter example

The counter component is implemented in `src/components/Counter.jsx` but is
commented out in `src/App.jsx`. To display it, uncomment `<Counter />` and
import it if needed:

```jsx
import Counter from "./components/Counter";
```

The counter supports increment, decrement, custom increment/decrement, and
reset actions.

## Validation

Before submitting changes, run:

```bash
npm run lint
npm run build
```
