import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import axiosClient from '../api/axiosClient.js'
import { notifySuccess, notifyError } from '../utils/Toast.js'

function CheckoutPage() {
  const {
    items,
    restaurantId,
    restaurantName,
    subtotal,
    deliveryFee,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart()
  const navigate = useNavigate()

  const [address, setAddress] = useState('')
  const [addressError, setAddressError] = useState('')
  const [loading, setLoading] = useState(false)

  // Display only: the server recalculates the real total
  const total = subtotal + deliveryFee

  async function handlePlaceOrder(e) {
    e.preventDefault()

    if (address.trim() === '') {
      setAddressError('Delivery address is required')
      return
    }
    setAddressError('')
    setLoading(true)

    try {
      const body = {
        restaurantId: restaurantId,
        deliveryAddress: address.trim(),
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      }
      const res = await axiosClient.post('/orders', body)
      clearCart()
      notifySuccess('Order placed successfully')
      navigate(`/orders/${res.data.orderId}`)
    } catch (error) {
      notifyError(error)
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>Shopping Cart &amp; Checkout</h2>
        <p className="text-muted mt-3">Your cart is empty.</p>
        <Link to="/restaurants" className="btn btn-primary">
          Browse restaurants
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <h2 className="mb-1">Shopping Cart &amp; Checkout</h2>
      <p className="text-muted">Ordering from {restaurantName}</p>

      <div className="row">
        <div className="col-md-7 mb-4">
          <ul className="list-group">
            {items.map((i) => (
              <li
                key={i.menuItemId}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div>
                  <strong>{i.title}</strong>
                  <div className="text-muted">{i.price.toFixed(2)} each</div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setQuantity(i.menuItemId, i.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{i.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setQuantity(i.menuItemId, i.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeItem(i.menuItemId)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-md-5">
          <form onSubmit={handlePlaceOrder} className="card card-body">
            <div className="d-flex justify-content-between">
              <span>Subtotal</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span>Delivery fee</span>
              <span>{deliveryFee.toFixed(2)}</span>
            </div>
            <hr />
            <div className="d-flex justify-content-between fw-bold mb-3">
              <span>Total</span>
              <span>{total.toFixed(2)}</span>
            </div>

            <label htmlFor="address" className="form-label">
              Delivery address
            </label>
            <textarea
              id="address"
              className={addressError ? 'form-control is-invalid' : 'form-control'}
              rows="3"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            {addressError && <div className="invalid-feedback">{addressError}</div>}

            <button type="submit" className="btn btn-primary mt-3" disabled={loading}>
              {loading ? 'Placing order...' : 'Place order'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage