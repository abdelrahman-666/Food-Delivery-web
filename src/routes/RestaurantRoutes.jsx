import { Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import ManageMenuItemsPage from "../pages/ManageMenuItemsPage";
import ManageRestaurantsPage from "../pages/ManageRestaurantsPage";
import MenuItemFormPage from "../pages/MenuItemFormPage";
import RestaurantFormPage from "../pages/RestaurantFormPage";

export const restaurantRoutes = [
  <Route
    key="manage-restaurants"
    path="/manage-restaurants"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <ManageRestaurantsPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-restaurants-new"
    path="/manage-restaurants/new"
    element={
      <ProtectedRoute allowedRoles={["Admin"]}>
        <RestaurantFormPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-restaurants-edit"
    path="/manage-restaurants/:id/edit"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <RestaurantFormPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-menu-items"
    path="/manage-menu-items"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <ManageMenuItemsPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-menu-items-by-restaurant"
    path="/manage-menu-items/:restaurantId"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <ManageMenuItemsPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-menu-items-new"
    path="/manage-menu-items/:restaurantId/new"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <MenuItemFormPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="manage-menu-items-edit"
    path="/manage-menu-items/:restaurantId/:itemId/edit"
    element={
      <ProtectedRoute allowedRoles={["Admin", "RestaurantOwner"]}>
        <MenuItemFormPage />
      </ProtectedRoute>
    }
  />,
];
