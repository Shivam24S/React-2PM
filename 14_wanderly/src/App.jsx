import { createBrowserRouter } from "react-router-dom";

import { RouterProvider } from "react-router-dom";
import MainLayout from "./routes/MainLayout";
import CarouselComponent from "./components/Home";

const App = () => {


  const router = createBrowserRouter([{
    path: "/",
    element: <MainLayout />,
    children: [{
      index: true,
      element: <CarouselComponent />

    }]




  }])



  return (
    <RouterProvider router={router} ></RouterProvider>
  );
};

export default App;
