import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/Pagination";
import RestaurantCard from "../components/RestaurantCard";
import Spinner from "../components/Spinner";
import { CUISINES } from "../constants/cuisines";
import { notifyError } from "../utils/Toast";
import "./RestaurantsCatalogPage.css";

const PAGE_SIZE = 9;

function RestaurantsCatalogPage() {
  const [searchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(() => searchParams.get("search") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchInput.trim());
  const [cuisine, setCuisine] = useState(() => {
    const requested = searchParams.get("cuisine");
    return CUISINES.includes(requested) ? requested : "";
  });
  const [maxDeliveryFee, setMaxDeliveryFee] = useState("");
  const [minRating, setMinRating] = useState("");
  const [page, setPage] = useState(1);

  const [restaurants, setRestaurants] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    async function loadRestaurants() {
      setLoading(true);
      try {
        const params = { page, pageSize: PAGE_SIZE };
        if (debouncedSearch) params.search = debouncedSearch;
        if (cuisine) params.cuisine = cuisine;
        if (maxDeliveryFee !== "") params.maxDeliveryFee = Number(maxDeliveryFee);
        if (minRating !== "") params.minRating = Number(minRating);

        const res = await axiosClient.get("/restaurants", { params });
        if (cancelled) return;

        setRestaurants(res.data.items ?? []);
        setTotalPages(res.data.totalPages ?? 0);
        setTotalCount(res.data.totalCount ?? 0);
      } catch (error) {
        if (!cancelled) notifyError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRestaurants();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, cuisine, maxDeliveryFee, minRating, page]);

  const hasFilters = Boolean(searchInput || cuisine || maxDeliveryFee !== "" || minRating !== "");

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setCuisine("");
    setMaxDeliveryFee("");
    setMinRating("");
    setPage(1);
  };

  return (
    <main className="page-container">
      <h1 className="page-title">Restaurants &amp; Menu Catalog</h1>

      <section className="catalog-filters" aria-label="Restaurant filters">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label htmlFor="catalog-search" className="form-label fw-semibold">
              Search
            </label>
            <input
              id="catalog-search"
              type="text"
              className="form-control"
              placeholder="Search restaurant or cuisine..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="col-sm-6 col-md-3">
            <label htmlFor="catalog-cuisine" className="form-label fw-semibold">
              Cuisine
            </label>
            <select
              id="catalog-cuisine"
              className="form-select"
              value={cuisine}
              onChange={(e) => {
                setCuisine(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Cuisines</option>
              {CUISINES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="col-sm-6 col-md-2">
            <label htmlFor="catalog-max-fee" className="form-label fw-semibold">
              Max Fee (EGP)
            </label>
            <input
              id="catalog-max-fee"
              type="number"
              min="0"
              step="1"
              className="form-control"
              placeholder="Any"
              value={maxDeliveryFee}
              onChange={(e) => {
                setMaxDeliveryFee(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="col-sm-6 col-md-2">
            <label htmlFor="catalog-min-rating" className="form-label fw-semibold">
              Min Rating
            </label>
            <select
              id="catalog-min-rating"
              className="form-select"
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any Rating</option>
              <option value="3">3.0+ Stars</option>
              <option value="3.5">3.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>

          <div className="col-sm-6 col-md-1 d-grid">
            <button
              type="button"
              className="btn btn-outline-secondary catalog-filters__reset"
              disabled={!hasFilters}
              onClick={handleResetFilters}
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {loading && <Spinner message="Loading restaurants..." />}

      {!loading && restaurants.length === 0 && (
        <EmptyState
          title="No matching restaurants"
          message={
            hasFilters
              ? "Try adjusting your search or filter criteria."
              : "No active restaurants are available right now."
          }
          actionText={hasFilters ? "Clear filters" : undefined}
          onAction={hasFilters ? handleResetFilters : undefined}
        />
      )}

      {!loading && restaurants.length > 0 && (
        <>
          <p className="catalog-summary">
            Showing {restaurants.length} of {totalCount} restaurant{totalCount === 1 ? "" : "s"}
          </p>

          <div className="row g-4 mb-4">
            {restaurants.map((restaurant) => (
              <div key={restaurant.restaurantId} className="col-md-6 col-lg-4">
                <RestaurantCard restaurant={restaurant} />
              </div>
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </main>
  );
}

export default RestaurantsCatalogPage;