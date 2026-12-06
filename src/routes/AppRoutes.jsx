import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";

import { authRoutes } from "./AuthRoutes";
import { restaurantRoutes } from "./RestaurantRoutes";
import { orderRoutes } from "./OrderRoutes";
import { adminRoutes } from "./AdminRoutes";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />

            {authRoutes}
            {restaurantRoutes}
            {orderRoutes}
            {adminRoutes}
        </Routes>
    );
}

export default AppRoutes;
