import { Routes, Route } from 'react-router'

import DashboardAdmin from '../pages/admin/DashboardAdmin'
import Login from '../pages/auth/Login'
import NotFound from '../pages/NotFound'

function AppRoutes(){
    return(
        <Routes>
            <Route path='/' element={<Login />} />
            <Route path='/dashboardAdmin' element={<DashboardAdmin />} />

            <Route path='*' element={<NotFound />} />
        </Routes>
    );
};

export default AppRoutes;