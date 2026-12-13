import { Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import CheckoutPage from "../pages/CheckoutPage";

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
];