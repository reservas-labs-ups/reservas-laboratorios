import { Routes, Route } from "react-router";

import DashboardAdmin from "../pages/admin/DashboardAdmin";
import AdminLayout from "../layouts/AdminLayout";
import Login from "../pages/auth/Login";
import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/dashboardAdmin" element={<AdminLayout />}>
        <Route index element={<DashboardAdmin />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
