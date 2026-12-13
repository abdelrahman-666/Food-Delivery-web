import { Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import CheckoutPage from "../pages/CheckoutPage";
import MyOrdersPage from "../pages/MyOrdersPage";
import OrderTrackingPage from "../pages/OrderTrackingPage";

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
   <Route
    key="order-tracking"
    path="/orders/:id"
    element={
      <ProtectedRoute allowedRoles={["Customer"]}>
        <OrderTrackingPage />
      </ProtectedRoute>
    }
  />,
];