import { Link } from "react-router-dom";
import "./RestaurantCard.css";

function RestaurantCard({ restaurant }) {
  const ratingText =
    restaurant.reviewCount > 0
      ? `${Number(restaurant.averageRating).toFixed(1)} (${restaurant.reviewCount})`
      : "No reviews yet";

  const feeText =
    Number(restaurant.deliveryFee) === 0
      ? "Free delivery"
      : `${Number(restaurant.deliveryFee).toFixed(2)} EGP delivery`;

  return (
    <article className="restaurant-card">
      <div>
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="restaurant-card__badge">{restaurant.cuisineCategory}</span>
          <span className="restaurant-card__rating">
            <span className="restaurant-card__star" aria-hidden="true">
              &#9733;{" "}
            </span>
            {ratingText}
          </span>
        </div>

        <h2 className="restaurant-card__title">{restaurant.name}</h2>

        <div className="restaurant-card__meta">
          <span>{feeText}</span>
          <span>&bull;</span>
          <span>{restaurant.estimatedDeliveryMinutes} mins</span>
        </div>
      </div>

      <Link
        to={`/restaurants/${restaurant.restaurantId}`}
        className="btn restaurant-card__cta w-100"
      >
        View Menu
      </Link>
    </article>
  );
}

export default RestaurantCard;
