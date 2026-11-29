import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import { Outlet } from "react-router";
import "./Layout.css";

function EstudianteLayout() {
  return (
    <div className="main-layout">
      <Sidebar rol="Estudiante" />

      <div className="user-main">
        <Navbar rol="Estudiante" />

        <main className="user-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default EstudianteLayout;
