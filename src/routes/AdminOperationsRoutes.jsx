import { Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import AdminDashboardPage from '../pages/AdminDashboardPage'
import IncomingOrdersPage from '../pages/IncomingOrdersPage'
import ReviewsCenterPage from '../pages/ReviewsCenterPage'

export const adminOperationsRoutes = [
    ['/admin/dashboard', 'Admin', AdminDashboardPage],
    ['/admin/orders', 'Admin', IncomingOrdersPage],
    ['/admin/reviews', 'Admin', ReviewsCenterPage],
    ['/owner/dashboard', 'RestaurantOwner', AdminDashboardPage],
    ['/owner/orders', 'RestaurantOwner', IncomingOrdersPage],
    ['/owner/reviews', 'RestaurantOwner', ReviewsCenterPage],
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