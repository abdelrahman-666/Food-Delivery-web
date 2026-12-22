import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../api/axiosClient.js'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import ReviewDialog from '../components/ReviewDialog.jsx'
import { notifySuccess, notifyError } from '../utils/Toast.js'

const PAGE_SIZE = 10

function MyOrdersPage() {
  const [orders, setOrders] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [reloadCount, setReloadCount] = useState(0)
  const [orderToCancel, setOrderToCancel] = useState(null) // id of the order waiting for confirmation
  const [orderToReview, setOrderToReview] = useState(null) // the order being reviewed

  // Load the orders again whenever the page number changes
  // (or after cancelling an order, which bumps reloadCount)
  useEffect(() => {
    let cancelled = false // becomes true when the user leaves the page

    async function loadOrders() {
      try {
        const res = await axiosClient.get('/orders/my', {
          params: { page: page, pageSize: PAGE_SIZE },
        })
        if (cancelled) return
        setOrders(res.data.items)
        setTotalPages(res.data.totalPages)
      } catch (error) {
        if (!cancelled) notifyError(error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadOrders()

    // Cleanup: ignore the answer if the user already left the page
    return () => {
      cancelled = true
    }
  }, [page, reloadCount])

  // Called when the user clicks a page number
  function handlePageChange(newPage) {
    if (newPage === page) return
    setLoading(true)
    setPage(newPage)
  }

  // Called when the user confirms in the modal
  async function handleConfirmCancel() {
    const orderId = orderToCancel
    setOrderToCancel(null)
    try {
      await axiosClient.post(`/orders/${orderId}/cancel`)
      notifySuccess('Order cancelled')
      setLoading(true)
      setReloadCount(reloadCount + 1)
    } catch (error) {
      notifyError(error)
    }
  }

  // Hide the Rate button right away, then reload the orders from the server
  function handleReviewSubmitted(orderId) {
    setOrders((current) =>
      current.map((o) => (o.orderId === orderId ? { ...o, hasReview: true } : o)),
    )
    setOrderToReview((current) => (current?.orderId === orderId ? null : current))
    setReloadCount((count) => count + 1)
  }

  return (
    <div className="container py-4">
      <h2 className="mb-3">My Orders History &amp; Tracking</h2>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" />
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="text-center py-5">
          <p className="text-muted">You have no orders yet.</p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse restaurants
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Restaurant</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td>#{o.orderId}</td>
                    <td>{o.restaurantName}</td>
                    <td>{new Date(o.createdAt).toLocaleString()}</td>
                    <td>{o.totalPrice.toFixed(2)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="d-flex gap-2">
                      <Link to={`/orders/${o.orderId}`} className="btn btn-outline-primary btn-sm">
                        Track
                      </Link>

                      {o.status === 'Pending' && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => setOrderToCancel(o.orderId)}
                        >
                          Cancel
                        </button>
                      )}

                      {o.status === 'Delivered' && !o.hasReview && (
                        <button
                          type="button"
                          className="btn btn-sm order-rate-button"
                          aria-haspopup="dialog"
                          onClick={() => setOrderToReview(o)}
                        >
                          <span aria-hidden="true">★ </span>
                          Rate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
      )}

      {orderToReview && (
        <ReviewDialog
          key={orderToReview.orderId}
          orderId={orderToReview.orderId}
          restaurantName={orderToReview.restaurantName}
          onClose={() => setOrderToReview(null)}
          onSubmitted={handleReviewSubmitted}
        />
      )}

      <ConfirmModal
        show={orderToCancel !== null}
        title="Cancel order"
        message="Are you sure you want to cancel this order?"
        confirmText="Yes, cancel"
        cancelText="Keep order"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setOrderToCancel(null)}
      />
    </div>
  )
}

export default MyOrdersPage