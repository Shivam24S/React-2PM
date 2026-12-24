import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavbarComponents from "../components/ui/Navbar";
import Footer from "../components/ui/Footer";

const MainLayout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="w-app-shell">
      <NavbarComponents />
      <main className={`w-main${isHome ? "" : " w-main-offset"}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
