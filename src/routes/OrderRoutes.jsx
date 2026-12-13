import { Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import CheckoutPage from "../pages/CheckoutPage";
import MyOrdersPage from "../pages/MyOrdersPage";

export const orderRoutes = [
  <Route
    key="checkout"
    path="/checkout"
    element={
      <ProtectedRoute allowedRoles={["Customer"]}>
        <CheckoutPage />
      </ProtectedRoute>
    }
  />,
  <Route
    key="my-orders"
    path="/orders"
    element={
      <ProtectedRoute allowedRoles={["Customer"]}>
        <MyOrdersPage />
      </ProtectedRoute>
    }
  />,
];