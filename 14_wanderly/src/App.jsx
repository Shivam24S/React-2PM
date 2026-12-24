import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import LoadingPage from "./components/ui/LoadingPage";
import ErrorPage from "./components/ui/ErrorPage";
import MainLayout from "./routes/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

const Home = lazy(() => import("./components/pages/Home"));
const Trips = lazy(() => import("./components/pages/Trips"));
const TripDetails = lazy(() => import("./components/pages/TripDetails"));
const Login = lazy(() => import("./components/pages/Login"));
const Booking = lazy(() => import("./components/pages/Booking"));
const MyBookings = lazy(() => import("./components/pages/MyBookings"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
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
            element: <MyBookings />,
          },
        ],
      },
      {
        path: "*",
        element: <ErrorPage notFound />,
      },
    ],
  },
]);

const App = () => {
  return (
    <Suspense fallback={<LoadingPage />}>
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default App;
