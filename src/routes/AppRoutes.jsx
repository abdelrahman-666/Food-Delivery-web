import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import HomePage from "../pages/HomePage";

import { authRoutes } from "./AuthRoutes";
import { restaurantRoutes } from "./RestaurantRoutes";
import { orderRoutes } from "./OrderRoutes";
import { adminRoutes } from "./AdminRoutes";
import { adminOperationsRoutes } from "./AdminOperationsRoutes";

const DASHBOARDS = {
    Admin: "/admin/dashboard",
    RestaurantOwner: "/owner/dashboard",
};

function AppRoutes() {
    const { role } = useAuth();
    const dashboard = DASHBOARDS[role];

    return (
        <Routes>
            <Route path="/" element={dashboard ? <Navigate to={dashboard} replace /> : <HomePage />} />

            {authRoutes}
            {restaurantRoutes}
            {orderRoutes}
            {adminRoutes}
            {adminOperationsRoutes}
        </Routes>
    );
}

export default AppRoutes;