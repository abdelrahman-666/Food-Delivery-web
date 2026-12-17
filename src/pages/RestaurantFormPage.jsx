import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import Spinner from "../components/Spinner";
import { CUISINES } from "../constants/cuisines";
import { useAuth } from "../context/AuthContext";
import { notifyError, notifySuccess } from "../utils/Toast";
import "./ManagementPages.css";

function RestaurantFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { role } = useAuth();
  const isAdmin = role === "Admin";

  const [owners, setOwners] = useState([]);
  const [ownerId, setOwnerId] = useState("");
  const [name, setName] = useState("");
  const [cuisineCategory, setCuisineCategory] = useState(CUISINES[0]);
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [estimatedDeliveryMinutes, setEstimatedDeliveryMinutes] = useState("30");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Quick "Add owner" modal state (Create mode, Admin only)
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [newOwnerName, setNewOwnerName] = useState("");
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newOwnerPassword, setNewOwnerPassword] = useState("");
  const [newOwnerPhone, setNewOwnerPhone] = useState("");
  const [creatingOwner, setCreatingOwner] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      setLoading(true);
      try {
        if (isEditMode) {
          const res = await axiosClient.get(`/restaurants/${id}`);
          if (cancelled) return;
          const r = res.data;
          setName(r.name ?? "");
          setCuisineCategory(r.cuisineCategory ?? CUISINES[0]);
          setDeliveryFee(String(r.deliveryFee ?? 0));
          setEstimatedDeliveryMinutes(String(r.estimatedDeliveryMinutes ?? 30));
        } else if (isAdmin) {
          const res = await axiosClient.get("/admin/owners", {
            params: { page: 1, pageSize: 50 },
          });
          if (cancelled) return;
          const ownerList = res.data.items ?? [];
          setOwners(ownerList);
          if (ownerList.length > 0) {
            setOwnerId(String(ownerList[0].userId));
          }
        }
      } catch (error) {
        if (!cancelled) {
          notifyError(error);
          if (isEditMode) {
            navigate("/manage-restaurants");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [id, isEditMode, isAdmin, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedName = name.trim();
    const fee = Number(deliveryFee);
    const minutes = Number(estimatedDeliveryMinutes);

    if (!trimmedName) {
      notifyError("Restaurant name is required.");
      return;
    }
    if (!cuisineCategory) {
      notifyError("Cuisine category is required.");
      return;
    }
    if (Number.isNaN(fee) || fee < 0) {
      notifyError("Delivery fee must be 0 or greater.");
      return;
    }
    if (!Number.isInteger(minutes) || minutes <= 0) {
      notifyError("Estimated delivery minutes must be greater than 0.");
      return;
    }
    if (!isEditMode && !ownerId) {
      notifyError("Please select a restaurant owner.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditMode) {
        await axiosClient.put(`/restaurants/${id}`, {
          name: trimmedName,
          cuisineCategory,
          deliveryFee: fee,
          estimatedDeliveryMinutes: minutes,
        });
        notifySuccess("Restaurant updated successfully");
      } else {
        await axiosClient.post("/restaurants", {
          ownerId: Number(ownerId),
          name: trimmedName,
          cuisineCategory,
          deliveryFee: fee,
          estimatedDeliveryMinutes: minutes,
        });
        notifySuccess("Restaurant created successfully");
      }
      navigate("/manage-restaurants");
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateOwner(e) {
    e.preventDefault();
    if (!newOwnerName.trim() || !newOwnerEmail.trim() || newOwnerPassword.length < 8) {
      notifyError("Name, valid email, and password (8+ chars) are required.");
      return;
    }

    setCreatingOwner(true);
    try {
      const res = await axiosClient.post("/admin/owners", {
        fullName: newOwnerName.trim(),
        email: newOwnerEmail.trim(),
        password: newOwnerPassword,
        phoneNumber: newOwnerPhone.trim() || null,
      });
      const createdOwner = res.data;
      setOwners((prev) => [...prev, createdOwner]);
      setOwnerId(String(createdOwner.userId));
      setShowOwnerModal(false);
      setNewOwnerName("");
      setNewOwnerEmail("");
      setNewOwnerPassword("");
      setNewOwnerPhone("");
      notifySuccess("Restaurant owner created");
    } catch (error) {
      notifyError(error);
    } finally {
      setCreatingOwner(false);
    }
  }

  if (loading) {
    return (
      <main className="page-container">
        <Spinner message="Loading restaurant form..." />
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="mb-3">
        <Link to="/manage-restaurants" className="btn btn-outline-secondary btn-sm">
          &larr; Back to Manage Restaurants
        </Link>
      </div>

      <h1 className="page-title">
        {isEditMode ? "Edit Restaurant" : "Create Restaurant"}
      </h1>

      <div className="management-card">
        <form onSubmit={handleSubmit}>
          {!isEditMode && isAdmin && (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label htmlFor="restaurant-owner" className="form-label fw-semibold mb-0">
                  Restaurant Owner
                </label>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowOwnerModal(true)}
                >
                  + Add Owner
                </button>
              </div>
              <select
                id="restaurant-owner"
                className="form-select"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                required
              >
                <option value="">Select an owner...</option>
                {owners.map((o) => (
                  <option key={o.userId} value={o.userId}>
                    {o.fullName} ({o.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="restaurant-name" className="form-label fw-semibold">
              Restaurant Name
            </label>
            <input
              id="restaurant-name"
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label htmlFor="restaurant-cuisine" className="form-label fw-semibold">
                Cuisine Category
              </label>
              <select
                id="restaurant-cuisine"
                className="form-select"
                value={cuisineCategory}
                onChange={(e) => setCuisineCategory(e.target.value)}
                required
              >
                {!CUISINES.includes(cuisineCategory) && cuisineCategory && (
                  <option value={cuisineCategory}>{cuisineCategory}</option>
                )}
                {CUISINES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label htmlFor="restaurant-fee" className="form-label fw-semibold">
                Delivery Fee (EGP)
              </label>
              <input
                id="restaurant-fee"
                type="number"
                min="0"
                step="0.5"
                className="form-control"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                required
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="restaurant-minutes" className="form-label fw-semibold">
                Estimated Delivery Minutes
              </label>
              <input
                id="restaurant-minutes"
                type="number"
                min="1"
                step="1"
                className="form-control"
                value={estimatedDeliveryMinutes}
                onChange={(e) => setEstimatedDeliveryMinutes(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn talabat-btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : isEditMode
                ? "Save Changes"
                : "Create Restaurant"}
            </button>
            <Link to="/manage-restaurants" className="btn btn-outline-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>

      {showOwnerModal && (
        <div
          className="modal d-block management-modal-backdrop"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleCreateOwner}>
                <div className="modal-header">
                  <h2 className="modal-title h5">Add Restaurant Owner</h2>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowOwnerModal(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="owner-fullname" className="form-label">
                      Full Name
                    </label>
                    <input
                      id="owner-fullname"
                      type="text"
                      className="form-control"
                      value={newOwnerName}
                      onChange={(e) => setNewOwnerName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="owner-email" className="form-label">
                      Email
                    </label>
                    <input
                      id="owner-email"
                      type="email"
                      className="form-control"
                      value={newOwnerEmail}
                      onChange={(e) => setNewOwnerEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="owner-password" className="form-label">
                      Password (min 8 characters)
                    </label>
                    <input
                      id="owner-password"
                      type="password"
                      minLength={8}
                      className="form-control"
                      value={newOwnerPassword}
                      onChange={(e) => setNewOwnerPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-0">
                    <label htmlFor="owner-phone" className="form-label">
                      Phone Number (optional)
                    </label>
                    <input
                      id="owner-phone"
                      type="text"
                      className="form-control"
                      value={newOwnerPhone}
                      onChange={(e) => setNewOwnerPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowOwnerModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn talabat-btn-primary"
                    disabled={creatingOwner}
                  >
                    {creatingOwner ? "Creating..." : "Create Owner"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default RestaurantFormPage;
