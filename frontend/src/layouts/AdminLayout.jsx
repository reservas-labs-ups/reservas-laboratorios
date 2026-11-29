import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import { Outlet } from "react-router";
import "./Layout.css";

function AdminLayout() {
  return (
    <div className="main-layout">
      <Sidebar rol="Admin" />

      <div className="user-main">
        <Navbar />

        <main className="user-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
