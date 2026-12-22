import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";

import { authRoutes } from "./AuthRoutes";
import { restaurantRoutes } from "./RestaurantRoutes";
import { orderRoutes } from "./OrderRoutes";
import { adminRoutes } from "./AdminRoutes";
import { adminOperationsRoutes } from "./AdminOperationsRoutes";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />

            {authRoutes}
            {restaurantRoutes}
            {orderRoutes}
            {adminRoutes}
            {adminOperationsRoutes}
        </Routes>
    );
}

export default AppRoutes;