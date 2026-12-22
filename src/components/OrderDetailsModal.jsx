import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { formatDate, formatEGP } from '../utils/format'
import { notifyError } from '../utils/Toast'
import Spinner from './Spinner'
import StatusBadge from './StatusBadge'
import './OrderDetailsModal.css'

const STEPS = [
    ['Pending', 'Pending'],
    ['Preparing', 'Preparing'],
    ['OutForDelivery', 'Out for delivery'],
    ['Delivered', 'Delivered'],
]

function OrderDetailsModal({ orderId, onClose }) {
    const [order, setOrder] = useState(null)

    useEffect(() => {
        let cancelled = false
        axiosClient
            .get(`/orders/${orderId}`)
            .then((res) => !cancelled && setOrder(res.data))
            .catch((error) => {
                if (cancelled) return
                notifyError(error)
                onClose()
            })
        return () => {
            cancelled = true
        }
    }, [orderId, onClose])

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose()
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onClose])

    const currentStep = STEPS.findIndex(([value]) => value === order?.status)

    return (
        <>
            <div className="modal d-block order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
                <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
                    <div className="modal-content">
                        <div className="modal-header align-items-start">
                            <div>
                                <div className="d-flex align-items-center gap-2">
                                    <h2 className="modal-title h5 fw-bold" id="order-title">Order #{orderId}</h2>
                                    {order && <StatusBadge status={order.status} size="sm" />}
                                </div>
                                {order && <div className="order-muted">Placed {formatDate(order.createdAt)}</div>}
                            </div>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} autoFocus />
                        </div>

                        <div className="modal-body">
                            {!order ? (
                                <Spinner message="Loading order..." />
                            ) : (
                                <>
                                    {currentStep >= 0 && (
                                        <ol className="order-steps">
                                            {STEPS.map(([value, label], index) => (
                                                <li
                                                    key={value}
                                                    className={`order-step ${index <= currentStep ? 'done' : ''} ${index === currentStep ? 'current' : ''}`}
                                                    aria-current={index === currentStep ? 'step' : undefined}
                                                >
                                                    {label}
                                                </li>
                                            ))}
                                        </ol>
                                    )}

                                    <div className="order-info">
                                        <div className="order-muted">Restaurant</div>
                                        <div className="fw-semibold mb-3">{order.restaurantName}</div>
                                        <div className="order-muted">Delivery address</div>
                                        <div className="fw-semibold text-break">{order.deliveryAddress}</div>
                                    </div>

                                    <h3 className="h6 fw-bold">Items</h3>
                                    {order.items.map((item) => (
                                        <div className="order-item" key={item.menuItemId}>
                                            <span className="order-qty align-self-start">{item.quantity}×</span>
                                            <div className="flex-grow-1">
                                                <div className="fw-semibold">{item.menuItemTitle}</div>
                                                <div className="order-muted">{formatEGP(item.unitPrice)} each</div>
                                            </div>
                                            <span className="fw-semibold text-nowrap">{formatEGP(item.quantity * item.unitPrice)}</span>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>

                        {order && (
                            <div className="modal-footer">
                                <span className="fw-semibold">Order total</span>
                                <span className="h5 fw-bold mb-0">{formatEGP(order.totalPrice)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="modal-backdrop show" />
        </>
    )
}

export default OrderDetailsModal