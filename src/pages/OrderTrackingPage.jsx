import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import axiosClient from '../api/axiosClient.js'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { notifyError } from '../utils/Toast.js'

const STEPS = ['Pending', 'Preparing', 'OutForDelivery', 'Delivered']
const STEP_LABELS = {
  Pending: 'Pending',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
}
const REFRESH_MS = 10000 // 10 seconds

// Where the "Back" button goes, depending on who is viewing the order
const BACK_LINKS = {
  Customer: '/my-orders',
  RestaurantOwner: '/owner/orders',
  Admin: '/admin/orders',
}

function OrderTrackingPage() {
  const { id } = useParams()
  const { role } = useAuth()
  const backLink = BACK_LINKS[role] ?? '/my-orders'

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load the order now, then again every 10 seconds
  useEffect(() => {
    let cancelled = false // becomes true when the user leaves the page

    async function loadOrder() {
      try {
        const res = await axiosClient.get(`/orders/${id}`)
        if (cancelled) return
        setOrder(res.data)

        // The order is finished: no need to keep asking the server
        if (res.data.status === 'Delivered' || res.data.status === 'Cancelled') {
          clearInterval(timer)
        }
      } catch (error) {
        if (cancelled) return
        // Not allowed (403) or not found (404): stop polling, it will never change
        const status = error.response?.status
        if (status === 403 || status === 404) {
          clearInterval(timer)
        }
        notifyError(error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    const timer = setInterval(loadOrder, REFRESH_MS)
    loadOrder()

    // Cleanup: stop the timer and ignore any request still in progress
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [id])

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">Order not found.</p>
        <Link to={backLink} className="btn btn-primary">
          Back to orders
        </Link>
      </div>
    )
  }

  const currentIndex = STEPS.indexOf(order.status)
  const isCancelled = order.status === 'Cancelled'

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Order #{order.orderId}</h2>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-muted">From {order.restaurantName}</p>

      {isCancelled && <div className="alert alert-danger">This order was cancelled.</div>}

      {!isCancelled && (
        <div className="d-flex justify-content-between text-center mb-4">
          {STEPS.map((step, index) => (
            <div key={step} className="flex-fill">
              <span
                className={
                  index <= currentIndex
                    ? 'badge rounded-pill bg-success'
                    : 'badge rounded-pill bg-secondary'
                }
              >
                {index + 1}
              </span>
              <div className={index <= currentIndex ? 'fw-bold' : 'text-muted'}>
                {STEP_LABELS[step]}
              </div>
            </div>
          ))}
        </div>
      )}

      <h5>Items</h5>
      <ul className="list-group mb-3">
        {order.items.map((i) => (
          <li key={i.menuItemId} className="list-group-item d-flex justify-content-between">
            <span>
              {i.menuItemTitle} x {i.quantity}
            </span>
            <span>{(i.unitPrice * i.quantity).toFixed(2)}</span>
          </li>
        ))}
      </ul>

      <div className="d-flex justify-content-between fw-bold mb-3">
        <span>Total</span>
        <span>{order.totalPrice.toFixed(2)}</span>
      </div>

      <p>
        <strong>Delivery address:</strong> {order.deliveryAddress}
      </p>

      <Link to={backLink} className="btn btn-outline-primary">
        Back to orders
      </Link>
    </div>
  )
}

export default OrderTrackingPage