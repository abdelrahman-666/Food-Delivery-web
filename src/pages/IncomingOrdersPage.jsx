import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import OrderDetailsModal from '../components/OrderDetailsModal'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatEGP } from '../utils/format'
import { notifyError, notifySuccess } from '../utils/Toast'
import './ManagementPages.css'
import './IncomingOrdersPage.css'

const TABS = [
    ['', 'All'],
    ['Pending', 'Pending'],
    ['Preparing', 'Preparing'],
    ['OutForDelivery', 'Out for delivery'],
    ['Delivered', 'Delivered'],
    ['Cancelled', 'Cancelled'],
]
const NEXT = {
    Pending: ['Preparing', 'Start preparing'],
    Preparing: ['OutForDelivery', 'Send out'],
    OutForDelivery: ['Delivered', 'Mark delivered'],
}
const NO_FILTERS = { status: '', restaurantId: '', page: 1 }

function IncomingOrdersPage() {
    const [filters, setFilters] = useState(NO_FILTERS)
    const [restaurants, setRestaurants] = useState([])
    const [result, setResult] = useState({ key: '', data: null, failed: false })
    const [reload, setReload] = useState(0)
    const [updatingId, setUpdatingId] = useState(null)
    const [viewId, setViewId] = useState(null)
    const [cancelId, setCancelId] = useState(null)
    const closeDetails = useCallback(() => setViewId(null), [])
    const { status, restaurantId, page } = filters
    const key = `${status}|${restaurantId}|${page}`

    useEffect(() => {
        axiosClient
            .get('/restaurants/manage', { params: { pageSize: 50 } })
            .then((res) => setRestaurants(res.data.items ?? []))
            .catch(notifyError)
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        let busy = false

        async function load() {
            if (busy) return
            busy = true
            try {
                const { data } = await axiosClient.get('/admin/orders', {
                    params: {
                        status: status || undefined,
                        restaurantId: restaurantId || undefined,
                        page,
                        pageSize: 10,
                    },
                    signal: controller.signal,
                })
                if (controller.signal.aborted) return
                // The last order on a page may have left the filter
                if (page > 1 && page > data.totalPages) {
                    setFilters((f) => ({ ...f, page: Math.max(data.totalPages, 1) }))
                } else {
                    setResult({ key, data, failed: false })
                }
            } catch {
                if (controller.signal.aborted) return
                setResult((r) => ({ key, data: r.key === key ? r.data : null, failed: true }))
            } finally {
                busy = false
            }
        }

        load()
        const timer = setInterval(load, 10000)
        return () => {
            clearInterval(timer)
            controller.abort()
        }
    }, [status, restaurantId, page, key, reload])

    async function advance(order) {
        setUpdatingId(order.orderId)
        const next = NEXT[order.status][0]
        try {
            await axiosClient.patch(`/orders/${order.orderId}/status`, { status: next })
            notifySuccess(`Order #${order.orderId} updated to ${next}`)
        } catch (error) {
            notifyError(error)
        } finally {
            setUpdatingId(null)
            setReload((n) => n + 1)
        }
    }

    async function cancelOrder() {
        const id = cancelId
        setCancelId(null)
        setUpdatingId(id)
        try {
            await axiosClient.patch(`/orders/${id}/status`, { status: 'Cancelled' })
            notifySuccess(`Order #${id} cancelled`)
        } catch (error) {
            notifyError(error)
        } finally {
            setUpdatingId(null)
            setReload((n) => n + 1)
        }
    }

    const setFilter = (name, value) => setFilters((f) => ({ ...f, page: 1, [name]: value }))
    const loading = result.key !== key
    const orders = result.data?.items ?? []

    return (
        <main className="page-container">
            <header className="mb-4">
                <h1 className="page-title mb-1">Incoming orders</h1>
            </header>

            {!loading && result.failed && (
                <div className="alert alert-danger">Orders could not be refreshed. Retrying automatically.</div>
            )}

            <section className="orders-panel mb-3">
                <div className="orders-tabs" role="group" aria-label="Filter by status">
                    {TABS.map(([value, label]) => (
                        <button
                            key={label}
                            type="button"
                            className={`orders-tab ${status === value ? 'active' : ''}`}
                            aria-pressed={status === value}
                            onClick={() => setFilter('status', value)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="orders-toolbar d-flex flex-wrap align-items-center gap-2">
                    <select
                        className="form-select form-select-sm orders-select"
                        aria-label="Restaurant"
                        value={restaurantId}
                        onChange={(e) => setFilter('restaurantId', e.target.value)}
                    >
                        <option value="">All restaurants</option>
                        {restaurants.map((r) => (
                            <option key={r.restaurantId} value={r.restaurantId}>{r.name}</option>
                        ))}
                    </select>
                    {(status || restaurantId) && (
                        <button type="button" className="btn btn-sm btn-link" onClick={() => setFilters(NO_FILTERS)}>
                            Reset filters
                        </button>
                    )}
                    {!loading && result.data && (
                        <span className="orders-muted ms-auto">
                            {result.data.totalCount} {result.data.totalCount === 1 ? 'order' : 'orders'}
                        </span>
                    )}
                </div>

                {loading && <Spinner message="Loading orders..." />}
                {!loading && !result.failed && orders.length === 0 && (
                    <EmptyState title="No orders found" message="No orders match this view yet." />
                )}

                {!loading && orders.length > 0 && (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0 orders-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Status</th>
                                    <th className="text-end">Total</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o.orderId}>
                                        <td data-label="Order">
                                            <div>
                                                <div className="fw-semibold">#{o.orderId}</div>
                                                <div className="orders-muted">{formatDate(o.createdAt)}</div>
                                            </div>
                                        </td>
                                        <td data-label="Customer">
                                            <div>
                                                <div className="fw-semibold">{o.customerName}</div>
                                                <div className="orders-muted">{o.restaurantName}</div>
                                            </div>
                                        </td>
                                        <td data-label="Status"><StatusBadge status={o.status} size="sm" /></td>
                                        <td data-label="Total" className="text-end fw-semibold">{formatEGP(o.totalPrice)}</td>
                                        <td className="text-end">
                                            <div className="d-flex justify-content-end gap-2 ms-auto">
                                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setViewId(o.orderId)}>
                                                    Details
                                                </button>
                                                {NEXT[o.status] && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm talabat-btn-primary"
                                                        disabled={updatingId !== null}
                                                        onClick={() => advance(o)}
                                                    >
                                                        {NEXT[o.status][1]}
                                                    </button>
                                                )}
                                                {NEXT[o.status] && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        disabled={updatingId !== null}
                                                        onClick={() => setCancelId(o.orderId)}
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {!loading && orders.length > 0 && (
                <Pagination
                    currentPage={page}
                    totalPages={result.data.totalPages}
                    onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
                />
            )}

            <ConfirmModal
                show={cancelId !== null}
                title="Cancel order"
                message={`Cancel order #${cancelId}? This cannot be undone.`}
                confirmText="Cancel order"
                cancelText="Keep order"
                variant="danger"
                onConfirm={cancelOrder}
                onCancel={() => setCancelId(null)}
            />

            {viewId !== null && <OrderDetailsModal orderId={viewId} onClose={closeDetails} />}
        </main>
    )
}

export default IncomingOrdersPage