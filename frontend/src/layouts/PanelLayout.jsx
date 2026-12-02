import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import "./Layout.css";

function PanelLayout({ rol }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="main-layout">
      <Sidebar rol={rol} abierto={menuAbierto} onNavegar={() => setMenuAbierto(false)} />
      {menuAbierto && <div className="fondo-menu" onClick={() => setMenuAbierto(false)} />}

      <div className="user-main">
        <Navbar rol={rol} onAbrirMenu={() => setMenuAbierto(true)} />
        <main className="user-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PanelLayout;
