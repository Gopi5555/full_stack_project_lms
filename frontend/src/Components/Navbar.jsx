import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import SideBar from "./SideBar";
import Footer from "./Footer";

function Navbar({ children }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false); // desktop: icon-only
  const [mobileOpen, setMobileOpen] = useState(false); // mobile: drawer

  // close drawer whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) setMobileOpen((o) => !o);
    else setCollapsed((c) => !c);
  };

  return (
    <div className="app-container">
      <Header toggleSidebar={toggleSidebar} />

      <div className="body-container">
        <SideBar collapsed={collapsed} mobileOpen={mobileOpen} />
        {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}

        <main className="main">{children}</main>
      </div>

      <Footer />
    </div>
  );
}

export default Navbar;
