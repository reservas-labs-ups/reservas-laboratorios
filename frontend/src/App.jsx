import "./style/App.css";
import { Routes, Route } from 'react-router'

import DashboardAdmin from './pages/admin/DashboardAdmin'
import Login from './pages/auth/Login'


function App() {
  return (
    <Routes>
      <Route path='/' element={<Login />} />
      <Route path='/dashboardAdmin' element={<DashboardAdmin />} />
    </Routes>
  );
}

export default App;
