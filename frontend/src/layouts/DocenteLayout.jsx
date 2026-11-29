import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import { Outlet } from "react-router";
import "./Layout.css";

function DocenteLayout() {
  return (
    <div className="main-layout">
      <Sidebar rol="Docente" />

      <div className="user-main">
        <Navbar rol="Docente" />

        <main className="user-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DocenteLayout;
