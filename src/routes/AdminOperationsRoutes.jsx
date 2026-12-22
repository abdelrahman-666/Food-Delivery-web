import { Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import AdminDashboardPage from '../pages/AdminDashboardPage'
import IncomingOrdersPage from '../pages/IncomingOrdersPage'

export const adminOperationsRoutes = [
    ['/admin/dashboard', 'Admin', AdminDashboardPage],
    ['/admin/orders', 'Admin', IncomingOrdersPage],
    ['/owner/dashboard', 'RestaurantOwner', AdminDashboardPage],
    ['/owner/orders', 'RestaurantOwner', IncomingOrdersPage],
].map(([path, role, Page]) => (
    <Route
        key={path}
        path={path}
        element={
            <ProtectedRoute allowedRoles={[role]}>
                <Page />
            </ProtectedRoute>
        }
    />
))