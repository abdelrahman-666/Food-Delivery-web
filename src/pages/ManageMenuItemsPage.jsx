import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";
import { notifyError, notifySuccess } from "../utils/Toast";
import "./ManagementPages.css";

function ManageMenuItemsPage() {
  const { restaurantId: paramRestaurantId } = useParams();
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [fallbackRestaurantId, setFallbackRestaurantId] = useState("");
  const selectedRestaurantId = paramRestaurantId || fallbackRestaurantId;
  const [menuItems, setMenuItems] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [targetItem, setTargetItem] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRestaurants() {
      setLoadingRestaurants(true);
      try {
        const res = await axiosClient.get("/restaurants/manage", {
          params: { page: 1, pageSize: 50 },
        });
        if (cancelled) return;
        const list = res.data.items ?? [];
        setRestaurants(list);
        if (!paramRestaurantId && list.length > 0) {
          setFallbackRestaurantId(String(list[0].restaurantId));
        }
      } catch (error) {
        if (!cancelled) notifyError(error);
      } finally {
        if (!cancelled) setLoadingRestaurants(false);
      }
    }

    loadRestaurants();
    return () => {
      cancelled = true;
    };
  }, [paramRestaurantId]);

  useEffect(() => {
    if (!selectedRestaurantId) return undefined;

    let cancelled = false;

    async function loadMenuItems() {
      setLoadingMenu(true);
      try {
        const res = await axiosClient.get(
          `/restaurants/${selectedRestaurantId}/menu-items`
        );
        if (cancelled) return;
        setMenuItems(res.data ?? []);
      } catch (error) {
        if (!cancelled) notifyError(error);
      } finally {
        if (!cancelled) setLoadingMenu(false);
      }
    }

    loadMenuItems();
    return () => {
      cancelled = true;
    };
  }, [selectedRestaurantId]);

  async function handleConfirmToggleAvailability() {
    if (!targetItem) return;
    const item = targetItem;
    setTargetItem(null);

    try {
      const res = await axiosClient.patch(
        `/menu-items/${item.menuItemId}/availability`,
        { isAvailable: !item.isAvailable }
      );
      setMenuItems((prev) =>
        prev.map((m) => (m.menuItemId === item.menuItemId ? res.data : m))
      );
      notifySuccess(
        res.data.isAvailable
          ? `"${res.data.title}" marked available`
          : `"${res.data.title}" marked unavailable`
      );
    } catch (error) {
      notifyError(error);
    }
  }

  return (
    <main className="page-container">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="page-title mb-0">Manage Menu Items</h1>
        {selectedRestaurantId && (
          <Link
            to={`/manage-menu-items/${selectedRestaurantId}/new`}
            className="btn talabat-btn-primary"
          >
            + Add Menu Item
          </Link>
        )}
      </div>

      {loadingRestaurants && <Spinner message="Loading restaurants..." />}

      {!loadingRestaurants && restaurants.length === 0 && (
        <EmptyState
          title="No restaurants available"
          message="You need at least one restaurant before managing menu items."
          actionText="Go to Manage Restaurants"
          onAction={() => navigate("/manage-restaurants")}
        />
      )}

      {!loadingRestaurants && restaurants.length > 0 && (
        <>
          <div className="management-card mb-4">
            <label htmlFor="menu-restaurant-select" className="form-label fw-semibold">
              Select Restaurant
            </label>
            <select
              id="menu-restaurant-select"
              className="form-select"
              value={selectedRestaurantId}
              onChange={(e) => {
                const nextId = e.target.value;
                setFallbackRestaurantId(nextId);
                navigate(
                  nextId ? `/manage-menu-items/${nextId}` : "/manage-menu-items"
                );
              }}
            >
              {restaurants.map((r) => (
                <option key={r.restaurantId} value={r.restaurantId}>
                  {r.name} ({r.cuisineCategory}){r.isActive ? "" : " - Inactive"}
                </option>
              ))}
            </select>
          </div>

          {loadingMenu && <Spinner message="Loading menu items..." />}

          {!loadingMenu && menuItems.length === 0 && (
            <EmptyState
              title="No menu items yet"
              message="Add your first dish to this restaurant's menu."
              actionText="Add Menu Item"
              onAction={() =>
                navigate(`/manage-menu-items/${selectedRestaurantId}/new`)
              }
            />
          )}

          {!loadingMenu && menuItems.length > 0 && (
            <div className="management-card">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => (
                      <tr key={item.menuItemId}>
                        <td className="fw-semibold">{item.title}</td>
                        <td className="text-muted">
                          {item.description || "—"}
                        </td>
                        <td>{Number(item.price).toFixed(2)} EGP</td>
                        <td>
                          <StatusBadge
                            status={item.isAvailable ? "available" : "unavailable"}
                          />
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-2">
                            <Link
                              to={`/manage-menu-items/${selectedRestaurantId}/${item.menuItemId}/edit`}
                              className="btn btn-outline-primary btn-sm"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                item.isAvailable
                                  ? "btn-outline-danger"
                                  : "btn-outline-success"
                              }`}
                              onClick={() => setTargetItem(item)}
                            >
                              {item.isAvailable
                                ? "Mark Unavailable"
                                : "Mark Available"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        show={targetItem !== null}
        title={
          targetItem?.isAvailable ? "Mark Item Unavailable" : "Mark Item Available"
        }
        message={
          targetItem
            ? `Are you sure you want to mark "${targetItem.title}" as ${
                targetItem.isAvailable ? "unavailable" : "available"
              }?`
            : ""
        }
        confirmText={targetItem?.isAvailable ? "Mark Unavailable" : "Mark Available"}
        variant={targetItem?.isAvailable ? "danger" : "primary"}
        onConfirm={handleConfirmToggleAvailability}
        onCancel={() => setTargetItem(null)}
      />
    </main>
  );
}

export default ManageMenuItemsPage;
