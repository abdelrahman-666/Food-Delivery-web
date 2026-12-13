import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../api/axiosClient.js'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import { notifySuccess, notifyError } from '../utils/Toast.js'

const PAGE_SIZE = 10

function MyOrdersPage() {
  const [orders, setOrders] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [reloadCount, setReloadCount] = useState(0)

  // Load the orders again whenever the page number changes
  // (or after cancelling an order, which bumps reloadCount)
  useEffect(() => {
    async function loadOrders() {
      setLoading(true)
      try {
        const res = await axiosClient.get('/orders/my', {
          params: { page: page, pageSize: PAGE_SIZE },
        })
        setOrders(res.data.items)
        setTotalPages(res.data.totalPages)
      } catch (error) {
        notifyError(error)
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [page, reloadCount])

  async function handleCancel(orderId) {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return
    }
    try {
      await axiosClient.post(`/orders/${orderId}/cancel`)
      notifySuccess('Order cancelled')
      setReloadCount(reloadCount + 1)
    } catch (error) {
      notifyError(error)
    }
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
                          onClick={() => handleCancel(o.orderId)}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}

export default MyOrdersPage