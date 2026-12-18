import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import Spinner from "../components/Spinner";
import { notifyError, notifySuccess } from "../utils/Toast";
import "./ManagementPages.css";

const FALLBACK_MENU_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">' +
      '<rect width="400" height="240" fill="#fff4ed"/>' +
      '<circle cx="200" cy="120" r="64" fill="#ffe0cc"/>' +
      '<circle cx="200" cy="120" r="46" fill="#ffffff" stroke="#ff5a00" stroke-width="4"/>' +
      '<text x="200" y="126" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ff5a00">Image Preview</text>' +
    "</svg>"
  );

function MenuItemFormPage() {
  const { restaurantId, itemId } = useParams();
  const isEditMode = Boolean(itemId);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditMode) return undefined;

    let cancelled = false;

    async function loadItem() {
      setLoading(true);
      try {
        const res = await axiosClient.get(`/restaurants/${restaurantId}/menu-items`);
        if (cancelled) return;
        const found = (res.data ?? []).find(
          (m) => m.menuItemId === Number(itemId)
        );
        if (!found) {
          notifyError("Menu item not found.");
          navigate(`/manage-menu-items/${restaurantId}`);
          return;
        }
        setTitle(found.title ?? "");
        setDescription(found.description ?? "");
        setPrice(String(found.price ?? ""));
        setImageUrl(found.imageUrl ?? "");
        setIsAvailable(Boolean(found.isAvailable));
      } catch (error) {
        if (!cancelled) notifyError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadItem();
    return () => {
      cancelled = true;
    };
  }, [isEditMode, restaurantId, itemId, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const numericPrice = Number(price);

    if (!trimmedTitle) {
      notifyError("Title is required.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      notifyError("Price must be greater than 0.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: description.trim() || null,
      price: numericPrice,
      imageUrl: imageUrl.trim() || null,
      isAvailable,
    };

    setSubmitting(true);
    try {
      if (isEditMode) {
        await axiosClient.put(`/menu-items/${itemId}`, payload);
        notifySuccess("Menu item updated successfully");
      } else {
        await axiosClient.post(`/restaurants/${restaurantId}/menu-items`, payload);
        notifySuccess("Menu item created successfully");
      }
      navigate(`/manage-menu-items/${restaurantId}`);
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  const previewSrc = imageUrl.trim() ? imageUrl.trim() : FALLBACK_MENU_IMAGE;

  if (loading) {
    return (
      <main className="page-container">
        <Spinner message="Loading menu item..." />
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="mb-3">
        <Link
          to={`/manage-menu-items/${restaurantId}`}
          className="btn btn-outline-secondary btn-sm"
        >
          &larr; Back to Menu Items
        </Link>
      </div>

      <h1 className="page-title">Menu Item Creation &amp; Editing</h1>

      <div className="management-card">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="item-title" className="form-label fw-semibold">
              Title
            </label>
            <input
              id="item-title"
              type="text"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="item-description" className="form-label fw-semibold">
              Description
            </label>
            <textarea
              id="item-description"
              className="form-control"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label htmlFor="item-price" className="form-label fw-semibold">
                Price (EGP)
              </label>
              <input
                id="item-price"
                type="number"
                min="0.01"
                step="0.01"
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="col-md-8">
              <label htmlFor="item-image-url" className="form-label fw-semibold">
                Image URL
              </label>
              <input
                id="item-image-url"
                type="url"
                className="form-control"
                placeholder="https://example.com/meal.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-3">
            <img
              key={previewSrc}
              src={previewSrc}
              alt="Menu item preview"
              className="menu-form-preview"
              onError={(e) => {
                if (e.currentTarget.dataset.fallbackApplied === "true") return;
                e.currentTarget.dataset.fallbackApplied = "true";
                e.currentTarget.src = FALLBACK_MENU_IMAGE;
              }}
            />
          </div>

          <div className="form-check mb-4">
            <input
              id="item-available"
              type="checkbox"
              className="form-check-input"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            <label htmlFor="item-available" className="form-check-label fw-semibold">
              Available for ordering
            </label>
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
                : "Create Menu Item"}
            </button>
            <Link
              to={`/manage-menu-items/${restaurantId}`}
              className="btn btn-outline-secondary"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default MenuItemFormPage;
