import { useEffect, useState } from "react";
import { Container, Dropdown } from "react-bootstrap";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { firebaseAuth } from "../../fireBase/fireBase";
import { useAuth } from "../../context/useAuth";
import { getInitials } from "../../utils/format";
import BrandMark from "./BrandMark";
import {
  IconArrowRight,
  IconBookmark,
  IconChevronDown,
  IconClose,
  IconLogOut,
  IconMenu,
} from "./Icons";

export default function NavbarComponents() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isHome = location.pathname === "/";
  const isHeroOverlay = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const handleLogOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut(firebaseAuth);
      setDrawerOpen(false);
      if (
        location.pathname.startsWith("/booking") ||
        location.pathname.startsWith("/myBookings")
      ) {
        navigate("/");
      }
    } catch (error) {
      console.error("Failed to sign out:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Traveler";
  const initials = getInitials(user?.displayName, user?.email);

  const navClass = [
    "w-navbar",
    isHeroOverlay ? "w-navbar--hero" : "",
    scrolled ? "w-navbar--scrolled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={navClass}>
        <Container className="d-flex align-items-center justify-content-between gap-3">
          <Link to="/" className="w-brand" aria-label="Wanderly Home">
            <BrandMark light={isHeroOverlay} size={30} />
            <span>Wanderly</span>
          </Link>

          <nav className="d-none d-lg-flex align-items-center gap-4" aria-label="Primary">
            <div className="w-nav-links">
              <NavLink to="/" end className="w-nav-link">
                Home
              </NavLink>
              <NavLink to="/trips" className="w-nav-link">
                Trips
              </NavLink>
              {user && (
                <NavLink to="/myBookings" className="w-nav-link">
                  My Bookings
                </NavLink>
              )}
            </div>

            {loading ? (
              <div className="w-nav-skeleton" aria-label="Checking session" />
            ) : user ? (
              <Dropdown align="end">
                <Dropdown.Toggle
                  as="button"
                  type="button"
                  className="w-user-trigger border-1"
                  id="wanderly-user-menu"
                  bsPrefix="w-dropdown-clean"
                >
                  <span className="w-user-avatar">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={displayName} />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="d-none d-xl-inline text-truncate" style={{ maxWidth: 130 }}>
                    {displayName}
                  </span>
                  <IconChevronDown size={14} />
                </Dropdown.Toggle>

                <Dropdown.Menu className="w-user-menu">
                  <div className="px-2 pt-1 pb-2 mb-1 border-bottom">
                    <div className="fw-bold small text-truncate" style={{ color: "var(--w-ink)" }}>
                      {displayName}
                    </div>
                    <div className="text-muted text-truncate" style={{ fontSize: "0.78rem" }}>
                      {user.email}
                    </div>
                  </div>
                  <Dropdown.Item as={Link} to="/myBookings">
                    <IconBookmark size={15} />
                    <span>My Bookings</span>
                  </Dropdown.Item>
                  <Dropdown.Divider className="my-1" />
                  <Dropdown.Item
                    as="button"
                    type="button"
                    onClick={handleLogOut}
                    disabled={loggingOut}
                    className="text-danger"
                  >
                    <IconLogOut size={15} />
                    <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link
                  to="/auth"
                  className={`w-btn w-btn-sm ${isHeroOverlay ? "w-btn-glass" : "w-btn-primary"}`}
                >
                  <span>Sign In</span>
                  <IconArrowRight size={14} />
                </Link>
              </div>
            )}
          </nav>

          <button
            type="button"
            className="w-nav-toggle d-lg-none"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <IconMenu size={20} />
          </button>
        </Container>
      </header>

      {drawerOpen && (
        <>
          <div
            className="w-drawer-backdrop d-lg-none"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="w-drawer d-lg-none" aria-label="Mobile navigation">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <Link to="/" className="w-brand" onClick={() => setDrawerOpen(false)}>
                <BrandMark size={28} />
                <span>Wanderly</span>
              </Link>
              <button
                type="button"
                className="w-nav-toggle"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
              >
                <IconClose size={18} />
              </button>
            </div>

            <nav className="d-flex flex-column" aria-label="Mobile primary">
              <NavLink to="/" end className="w-drawer-link" onClick={() => setDrawerOpen(false)}>
                <span>Home</span>
                <IconArrowRight size={18} />
              </NavLink>
              <NavLink to="/trips" className="w-drawer-link" onClick={() => setDrawerOpen(false)}>
                <span>Trips</span>
                <IconArrowRight size={18} />
              </NavLink>
              {user && (
                <NavLink
                  to="/myBookings"
                  className="w-drawer-link"
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>My Bookings</span>
                  <IconArrowRight size={18} />
                </NavLink>
              )}
            </nav>

            <div className="mt-auto pt-4 border-top">
              {loading ? (
                <div className="w-nav-skeleton w-100" />
              ) : user ? (
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <span className="w-user-avatar" style={{ width: 40, height: 40 }}>
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={displayName} />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="overflow-hidden">
                      <div className="fw-bold text-truncate" style={{ color: "var(--w-ink)" }}>
                        {displayName}
                      </div>
                      <div className="small text-muted text-truncate">{user.email}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="w-btn w-btn-outline w-100"
                    onClick={handleLogOut}
                    disabled={loggingOut}
                  >
                    <IconLogOut size={16} />
                    <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                  </button>
                </div>
              ) : (
                <div className="d-grid gap-2">
                  <Link
                    to="/auth"
                    className="w-btn w-btn-primary w-100"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>Sign In / Create Account</span>
                    <IconArrowRight size={16} />
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
