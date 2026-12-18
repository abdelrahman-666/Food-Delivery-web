import { Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import RevenueSummaryPage from "../pages/RevenueSummaryPage";

export const adminRoutes = [
    <Route
        key="admin-revenue"
        path="/admin/revenue"
        element={
            <ProtectedRoute allowedRoles={["Admin"]}>
                <RevenueSummaryPage />
            </ProtectedRoute>
        }
    />,
    <Route
        key="owner-revenue"
        path="/owner/revenue"
        element={
            <ProtectedRoute allowedRoles={["RestaurantOwner"]}>
                <RevenueSummaryPage />
            </ProtectedRoute>
        }
    />,
];
