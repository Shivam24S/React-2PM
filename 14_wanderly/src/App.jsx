import { createBrowserRouter } from "react-router-dom";

import { RouterProvider } from "react-router-dom";

import { lazy, Suspense } from "react";
import MyBookings from "./components/pages/MyBookings";

const MainLayout = lazy(() => import("./routes/MainLayout"));
const Trips = lazy(() => import("./components/pages/Trips"));
const CarouselComponent = lazy(() => import("./components/pages/Home"));
const TripDetails = lazy(() => import("./components/pages/TripDetails"));
const Login = lazy(() => import("./components/pages/Login"));
const ErrorPage = lazy(() => import("./components/ui/ErrorPage"));
const Booking = lazy(() => import("./components/pages/Booking"));
const LoadingPage = lazy(() => import("./components/ui/LoadingPage"));
const ProtectedRoute = lazy(() => import("./routes/ProtectedRoute"));

const App = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <MainLayout />,
      errorElement: <ErrorPage />,
      children: [
        {
          index: true,
          element: <CarouselComponent />,
        },
        {
          path: "trips",
          element: <Trips />,
        },
        {
          path: "trips/:id",
          element: <TripDetails />,
        },
        {
          path: "auth",
          element: <Login />,
        },

        {
          element: <ProtectedRoute />,
          children: [
            {
              path: "booking/:id",
              element: <Booking />,
            },
            {
              path: "myBookings",
              element: <MyBookings />
            }
          ],
        },
      ],
    },
  ]);

  return (
    <Suspense fallback={<LoadingPage />}>
      <RouterProvider router={router}></RouterProvider>;
    </Suspense>
  );
};

export default App;
