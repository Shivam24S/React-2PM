# Wanderly

> Curated international journeys, handcrafted day-by-day itineraries, and seamless trip booking powered by React and Firebase.

**Live Demo:** [https://fir-auth-2pm.web.app/](https://fir-auth-2pm.web.app/)

---

## Features

- **Editorial Homepage** — Full-bleed hero carousel with destination quick-search autocomplete, difficulty selector, live stats bar, featured escapes with difficulty filters, iconic destinations mosaic, testimonials, and validated newsletter form.
- **Explore Trips (`/trips`)** — URL-synced live search (by name, destination, overview, or highlights), difficulty pills (`Easy`, `Moderate`, `Challenging`), budget cap filter, and sorting (featured, price low/high, highest rated, shortest duration).
- **Trip Details (`/trips/:id`)** — Hero banner, overview, highlights grid, expandable day-by-day itinerary accordion, inclusions & exclusions, best time to visit, related journeys, sticky booking card with live traveler estimate, and a validated **Send an Inquiry** modal.
- **Authentication (`/auth`)** — Responsive split-panel auth experience supporting email/password sign-in, account creation (with display name via `updateProfile`), Google Sign-In, password reset (`sendPasswordResetEmail`), password visibility toggle, contextual redirect back to the requested page, and friendly error mapping.
- **Protected Booking Flow (`/booking/:id`)** — Pre-fills account info and traveler count (`?members=`), validates phone/email/future departure dates/guests (1–12), calculates totals live, saves reservations to Cloud Firestore with trip snapshot metadata, and displays an in-page confirmation receipt with the booking reference ID.
- **My Bookings (`/myBookings`)** — User-specific Firestore query with loading skeletons, retryable error states, automatic client-sorted fallback if the composite index is missing, summary metrics, status filter tabs (`All`, `Confirmed`, `Cancelled`), live search, reservation details modal, and booking cancellation.
- **Responsive Design & UX States** — Adaptive transparent-to-frosted navbar with avatar menu and mobile drawer (`Escape` supported), custom SVG brand mark & icons, lazy-loaded routes, and branded loading / 404 / error pages.

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, React Bootstrap 2 & Bootstrap 5
- **Typography:** Fraunces & Plus Jakarta Sans (Google Fonts)
- **Backend & Hosting:** Firebase Authentication (Email/Password + Google), Cloud Firestore, Firebase Hosting
- **Tooling:** ESLint 10 (with React Hooks & React Refresh plugins)

## Project Structure

```text
src/
├── components/
│   ├── pages/
│   │   ├── Booking.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── MyBookings.jsx
│   │   ├── TripDetails.jsx
│   │   └── Trips.jsx
│   └── ui/
│       ├── BrandMark.jsx
│       ├── ErrorPage.jsx
│       ├── Footer.jsx
│       ├── Icons.jsx
│       ├── LoadingPage.jsx
│       ├── Navbar.jsx
│       └── TripCard.jsx
├── context/
│   ├── AuthContext.jsx
│   └── useAuth.js
├── data/
│   └── trip.js
├── fireBase/
│   └── fireBase.js
├── routes/
│   ├── MainLayout.jsx
│   └── ProtectedRoute.jsx
├── utils/
│   └── format.js
├── App.jsx
├── index.css
└── main.jsx
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended) and npm
- A Firebase project

### Installation

1. Clone the repository and enter the project directory:

```bash
git clone <repository-url>
cd 14_wanderly
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root with your Firebase web configuration:

```env
VITE_FB_API_KEY=your_api_key
VITE_FB_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FB_PROJECT_ID=your_project_id
VITE_FB_STORAGEBUCKET=your_project.firebasestorage.app
VITE_FB_MESSAGINGSENDERID=your_messaging_sender_id
VITE_FB_APP_ID=your_app_id
```

The values are read in `src/fireBase/fireBase.js`.

### Firebase Setup

1. Create a Firebase project.
2. Enable **Email/Password** and **Google** authentication providers.
3. Create a **Cloud Firestore** database.
4. Add your deployment domain (e.g. `fir-auth-2pm.web.app`) and `localhost` under **Authentication → Settings → Authorized domains**.
5. Create a Firestore composite index on `bookings`:
   - `userId` (**Ascending**)
   - `createdAt` (**Descending**)
   *(If this index is not yet deployed, `MyBookings` automatically falls back to client-side sorting.)*
6. Configure Firestore security rules:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /bookings/{bookingId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
      allow read: if request.auth != null
        && resource.data.userId == request.auth.uid;
      allow update: if request.auth != null
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == resource.data.userId;
    }

    match /inquiries/{inquiryId} {
      allow create: if true;
    }
  }
}
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Application Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Editorial homepage with hero carousel & destination finder |
| `/trips` | Public | Explore Trips with search, filters, and sorting |
| `/trips/:id` | Public | Trip details, itinerary, live estimator & inquiry modal |
| `/auth` | Public | Sign in, create account, Google Sign-In & password reset |
| `/booking/:id` | Protected | Validated trip booking form & confirmation receipt |
| `/myBookings` | Protected | User's bookings with filters, details modal & cancellation |
| `*` | Public | Branded 404 Not Found page |

## Deployment

Build and deploy to Firebase Hosting:

```bash
npm run build
firebase deploy --only hosting
```

Live site: [https://fir-auth-2pm.web.app/](https://fir-auth-2pm.web.app/)

`firebase.json` serves `dist/` and rewrites all routes to `/index.html` for client-side routing.
