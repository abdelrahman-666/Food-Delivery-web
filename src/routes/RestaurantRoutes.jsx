import { Route } from "react-router-dom";
import RestaurantDetailsPage from "../pages/RestaurantDetailsPage";
import RestaurantsCatalogPage from "../pages/RestaurantsCatalogPage";

export const restaurantRoutes = [
  <Route
    key="restaurants-catalog"
    path="/restaurants"
    element={<RestaurantsCatalogPage />}
  />,
  <Route
    key="restaurant-details"
    path="/restaurants/:id"
    element={<RestaurantDetailsPage />}
  />,
];
