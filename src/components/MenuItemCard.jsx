import { useAuth } from "../context/AuthContext";
import StatusBadge from "./StatusBadge";
import "./MenuItemCard.css";

const FALLBACK_MENU_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">' +
      '<rect width="400" height="240" fill="#fff4ed"/>' +
      '<circle cx="200" cy="120" r="64" fill="#ffe0cc"/>' +
      '<circle cx="200" cy="120" r="46" fill="#ffffff" stroke="#ff5a00" stroke-width="4"/>' +
      '<text x="200" y="126" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ff5a00">Talabat Meal</text>' +
    "</svg>"
  );

function MenuItemCard({ item, onAdd }) {
  const { role } = useAuth();
  const showAddButton = typeof onAdd === "function" && role === "Customer";

  const imageSrc = item.imageUrl?.trim() ? item.imageUrl.trim() : FALLBACK_MENU_IMAGE;

  const handleImageError = (event) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";
    img.src = FALLBACK_MENU_IMAGE;
  };

  return (
    <article className="menu-item-card">
      <div className="menu-item-card__image-wrap">
        <img
          src={imageSrc}
          alt={item.title}
          className="menu-item-card__image"
          onError={handleImageError}
        />
      </div>

      <div className="menu-item-card__body">
        <div>
          <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
            <h3 className="menu-item-card__title">{item.title}</h3>
            {!item.isAvailable && <StatusBadge status="unavailable" size="sm" />}
          </div>
          {item.description && (
            <p className="menu-item-card__description">{item.description}</p>
          )}
        </div>

        <div className="menu-item-card__footer">
          <span className="menu-item-card__price">{Number(item.price).toFixed(2)} EGP</span>

          {showAddButton && (
            <button
              type="button"
              className="btn menu-item-card__add-btn btn-sm"
              disabled={!item.isAvailable}
              onClick={() => onAdd(item)}
            >
              {item.isAvailable ? "Add to cart" : "Out of stock"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default MenuItemCard;
