import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { notifyError, notifySuccess } from "../utils/Toast";
import "./ManagementPages.css";

const PAGE_SIZE = 10;

function ManageRestaurantsPage() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const isAdmin = role === "Admin";

  const [restaurants, setRestaurants] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);
  const [targetRestaurant, setTargetRestaurant] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadManagedRestaurants() {
      setLoading(true);
      try {
        const res = await axiosClient.get("/restaurants/manage", {
          params: { page, pageSize: PAGE_SIZE },
        });
        if (cancelled) return;
        setRestaurants(res.data.items ?? []);
        setTotalPages(res.data.totalPages ?? 0);
      } catch (error) {
        if (!cancelled) notifyError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadManagedRestaurants();
    return () => {
      cancelled = true;
    };
  }, [page, reloadCount]);

  async function handleConfirmStatusToggle() {
    if (!targetRestaurant) return;
    const current = targetRestaurant;
    setTargetRestaurant(null);

    try {
      await axiosClient.patch(`/restaurants/${current.restaurantId}/status`, {
        isActive: !current.isActive,
      });
      notifySuccess(
        current.isActive ? "Restaurant deactivated" : "Restaurant activated"
      );
      setReloadCount((c) => c + 1);
    } catch (error) {
      notifyError(error);
    }
  }

  return (
    <main className="page-container">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="page-title mb-0">Manage Restaurants</h1>
        {isAdmin && (
          <Link to="/manage-restaurants/new" className="btn talabat-btn-primary">
            + Add Restaurant
          </Link>
        )}
      </div>

      {loading && <Spinner message="Loading restaurants..." />}

      {!loading && restaurants.length === 0 && (
        <EmptyState
          title="No restaurants found"
          message={
            isAdmin
              ? "Create your first restaurant to get started."
              : "No restaurants are assigned to your account yet."
          }
          actionText={isAdmin ? "Add Restaurant" : undefined}
          onAction={isAdmin ? () => navigate("/manage-restaurants/new") : undefined}
        />
      )}

      {!loading && restaurants.length > 0 && (
        <div className="management-card">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Cuisine</th>
                  <th>Delivery Fee</th>
                  <th>Est. Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.restaurantId}>
                    <td className="fw-semibold">{r.name}</td>
                    <td>{r.cuisineCategory}</td>
                    <td>{Number(r.deliveryFee).toFixed(2)} EGP</td>
                    <td>{r.estimatedDeliveryMinutes} mins</td>
                    <td>
                      <StatusBadge status={r.isActive ? "active" : "inactive"} />
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-2">
                        <Link
                          to={`/manage-restaurants/${r.restaurantId}/edit`}
                          className="btn btn-outline-primary btn-sm"
                        >
                          Edit Details
                        </Link>
                        <Link
                          to={`/manage-menu-items/${r.restaurantId}`}
                          className="btn btn-outline-secondary btn-sm"
                        >
                          Manage Menu
                        </Link>
                        {isAdmin && (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              r.isActive ? "btn-outline-danger" : "btn-outline-success"
                            }`}
                            onClick={() => setTargetRestaurant(r)}
                          >
                            {r.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        show={targetRestaurant !== null}
        title={targetRestaurant?.isActive ? "Deactivate Restaurant" : "Activate Restaurant"}
        message={
          targetRestaurant
            ? `Are you sure you want to ${
                targetRestaurant.isActive ? "deactivate" : "activate"
              } "${targetRestaurant.name}"?`
            : ""
        }
        confirmText={targetRestaurant?.isActive ? "Deactivate" : "Activate"}
        variant={targetRestaurant?.isActive ? "danger" : "primary"}
        onConfirm={handleConfirmStatusToggle}
        onCancel={() => setTargetRestaurant(null)}
      />
    </main>
  );
}

export default ManageRestaurantsPage;
