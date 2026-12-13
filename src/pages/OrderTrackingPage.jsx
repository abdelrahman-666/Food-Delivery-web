import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import axiosClient from '../api/axiosClient.js'
import StatusBadge from '../components/StatusBadge.jsx'
import { notifyError } from '../utils/Toast.js'

const STEPS = ['Pending', 'Preparing', 'OutForDelivery', 'Delivered']
const STEP_LABELS = {
  Pending: 'Pending',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for Delivery',
  Delivered: 'Delivered',
}
const REFRESH_MS = 10000 // 10 seconds

function OrderTrackingPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load the order now, then again every 10 seconds
  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await axiosClient.get(`/orders/${id}`)
        setOrder(res.data)
      } catch (error) {
        notifyError(error)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
    const timer = setInterval(loadOrder, REFRESH_MS)

    // Cleanup: stop the timer when the user leaves the page
    return () => clearInterval(timer)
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
        <Link to="/orders" className="btn btn-primary">
          Back to my orders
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

      <Link to="/orders" className="btn btn-outline-primary">
        Back to my orders
      </Link>
    </div>
  )
}

export default OrderTrackingPage