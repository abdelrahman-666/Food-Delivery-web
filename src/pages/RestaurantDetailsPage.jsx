import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import MenuItemCard from "../components/MenuItemCard";
import ReviewsList from "../components/ReviewsList";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";
import { useCart } from "../context/CartContext";
import { notifyError, notifySuccess } from "../utils/Toast";
import "./RestaurantDetailsPage.css";

function RestaurantDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, replaceCart } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  // The item waiting for the user's answer when the cart has another restaurant
  const [pendingItem, setPendingItem] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDetails() {
      setLoading(true);
      setNotFound(false);

      const [restaurantResult, menuResult] = await Promise.allSettled([
        axiosClient.get(`/restaurants/${id}`),
        axiosClient.get(`/restaurants/${id}/menu-items`),
      ]);

      if (cancelled) return;

      if (restaurantResult.status === "rejected") {
        const status = restaurantResult.reason?.response?.status;
        if (status === 404) {
          setNotFound(true);
        } else {
          notifyError(restaurantResult.reason);
        }
        setRestaurant(null);
        setMenuItems([]);
        setLoading(false);
        return;
      }

      setRestaurant(restaurantResult.value.data);

      if (menuResult.status === "fulfilled") {
        setMenuItems(menuResult.value.data ?? []);
      } else {
        const menuStatus = menuResult.reason?.response?.status;
        // Menu items endpoint may return 404 before MenuItemsController is merged.
        if (menuStatus !== 404) {
          notifyError(menuResult.reason);
        }
        setMenuItems([]);
      }

      setLoading(false);
    }

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="page-container">
        <Spinner message="Loading restaurant menu..." />
      </main>
    );
  }

  if (notFound || !restaurant) {
    return (
      <main className="page-container">
        <EmptyState
          title="Restaurant not found"
          message="This restaurant may be inactive or no longer available."
          actionText="Back to Restaurants"
          onAction={() => navigate("/restaurants")}
        />
      </main>
    );
  }

  // The restaurant info that CartContext stores with the cart
  const cartRestaurant = {
    restaurantId: Number(id),
    name: restaurant.name,
    deliveryFee: Number(restaurant.deliveryFee),
  };

  // Only the fields the cart needs
  function toCartItem(item) {
    return { menuItemId: item.menuItemId, title: item.title, price: Number(item.price) };
  }

  // Called by the "Add to cart" button of MenuItemCard
  function handleAdd(item) {
    const added = addItem(cartRestaurant, toCartItem(item));
    if (added) {
      notifySuccess(`${item.title} added to cart`);
    } else {
      // The cart already has items from another restaurant: ask the user
      setPendingItem(item);
    }
  }

  // The user agreed to empty the old cart and start a new one
  function handleReplaceCart() {
    replaceCart(cartRestaurant, toCartItem(pendingItem));
    notifySuccess(`${pendingItem.title} added to a new cart`);
    setPendingItem(null);
  }

  const ratingLabel =
    restaurant.reviewCount > 0
      ? `${Number(restaurant.averageRating).toFixed(1)} (${restaurant.reviewCount} review${restaurant.reviewCount === 1 ? "" : "s"})`
      : "No reviews yet";

  const feeLabel =
    Number(restaurant.deliveryFee) === 0
      ? "Free delivery"
      : `${Number(restaurant.deliveryFee).toFixed(2)} EGP delivery fee`;

  return (
    <main className="page-container">
      <div className="mb-3">
        <Link to="/restaurants" className="btn btn-outline-secondary btn-sm">
          &larr; Back to Restaurants
        </Link>
      </div>

      <section className="restaurant-hero">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          <div>
            <span className="restaurant-hero__cuisine">{restaurant.cuisineCategory}</span>
            <h1 className="page-title mb-1">{restaurant.name}</h1>
          </div>
          {!restaurant.isActive && <StatusBadge status="inactive" />}
        </div>

        <div className="restaurant-hero__stats">
          <span>
            <span className="restaurant-hero__star" aria-hidden="true">
              &#9733;{" "}
            </span>
            {ratingLabel}
          </span>
          <span>&bull;</span>
          <span>{feeLabel}</span>
          <span>&bull;</span>
          <span>Estimated delivery: {restaurant.estimatedDeliveryMinutes} mins</span>
        </div>
      </section>

      <section aria-label="Menu items">
        <h2 className="section-title">Menu</h2>

        {menuItems.length === 0 ? (
          <EmptyState
            title="No menu items yet"
            message="Check back soon for delicious dishes from this restaurant."
          />
        ) : (
          <div className="row g-4">
            {menuItems.map((item) => (
              <div key={item.menuItemId} className="col-sm-6 col-lg-4">
                <MenuItemCard item={item} onAdd={handleAdd} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="restaurant-reviews-slot" aria-label="Customer reviews">
        <h2 className="section-title">Reviews</h2>
        <ReviewsList
          restaurantId={Number(id)}
          averageRating={restaurant.averageRating}
        />
      </section>

      <ConfirmModal
        show={pendingItem !== null}
        title="Start a new cart?"
        message="Your cart has items from another restaurant. Do you want to empty it and add this item instead?"
        confirmText="Yes, start new cart"
        cancelText="Keep my cart"
        variant="danger"
        onConfirm={handleReplaceCart}
        onCancel={() => setPendingItem(null)}
      />
    </main>
  );
}

export default RestaurantDetailsPage;