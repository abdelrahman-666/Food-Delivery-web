import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../api/axiosClient'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatEGP } from '../utils/format'
import { notifyError } from '../utils/Toast'
import './AdminDashboardPage.css'

const STATUSES = ['Pending', 'Preparing', 'OutForDelivery', 'Delivered', 'Cancelled']

function useApi(url) {
    const [state, setState] = useState({ data: null, failed: false })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let cancelled = false
        axiosClient
            .get(url)
            .then((res) => !cancelled && setState({ data: res.data, failed: false }))
            .catch((error) => {
                if (cancelled) return
                setState({ data: null, failed: true })
                notifyError(error)
            })
        return () => {
            cancelled = true
        }
    }, [url, attempt])

    const retry = () => {
        setState({ data: null, failed: false })
        setAttempt((n) => n + 1)
    }

    return { ...state, retry }
}

function Pending({ request }) {
    if (!request.failed) return <Spinner size="sm" message="Loading..." />
    return (
        <div className="alert alert-danger mb-0">
            This section could not be loaded.{' '}
            <button type="button" className="btn btn-link alert-link p-0 align-baseline" onClick={request.retry}>
                Try again
            </button>
        </div>
    )
}

function AdminDashboardPage() {
    const { role, user } = useAuth()
    const isAdmin = role === 'Admin'
    const stats = useApi('/admin/stats/revenue')
    const orders = useApi('/admin/orders?page=1&pageSize=5')
    const restaurants = useApi('/restaurants/manage?pageSize=50')

    const byStatus = stats.data?.ordersByStatus ?? []
    const count = (status) => byStatus.find((s) => s.status === status)?.count ?? 0
    const total = byStatus.reduce((sum, s) => sum + s.count, 0)
    const list = restaurants.data?.items ?? []
    const allLoaded = restaurants.data && list.length === restaurants.data.totalCount

    return (
        <main className="page-container">
            <header className="mb-4">
                <h1 className="page-title mb-1">Welcome back, {user?.fullName}</h1>
                <p className="text-muted mb-0">
                    {isAdmin
                        ? 'Orders, revenue and restaurants across the platform.'
                        : 'Orders and revenue for your restaurants.'}
                </p>
            </header>

            {stats.data ? (
                <div className="row g-3 mb-3">
                    {[
                        ['Total revenue', formatEGP(stats.data.totalRevenue), 'From delivered orders'],
                        ['Total orders', total, 'All statuses'],
                        ['Delivered orders', count('Delivered'), 'Completed'],
                    ].map(([label, value, note]) => (
                        <div className="col-md-4" key={label}>
                            <div className="dash-panel dash-kpi-main h-100">
                                <div className="dash-label">{label}</div>
                                <div className="dash-value">{value}</div>
                                <div className="dash-label">{note}</div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="dash-panel mb-3"><Pending request={stats} /></div>
            )}

            <div className="row g-3 mb-3">
                <div className="col-xl-8">
                    <section className="dash-panel h-100">
                        <h2 className="section-title">Recent orders</h2>
                        {!orders.data ? (
                            <Pending request={orders} />
                        ) : orders.data.items.length === 0 ? (
                            <p className="text-muted mb-0">No orders yet.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table align-middle mb-0 text-nowrap">
                                    <thead>
                                        <tr className="dash-label">
                                            <th>Order</th><th>Customer</th><th>Restaurant</th>
                                            <th>Status</th><th className="text-end">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.data.items.map((o) => (
                                            <tr key={o.orderId}>
                                                <td>
                                                    <div className="fw-semibold">#{o.orderId}</div>
                                                    <div className="dash-label">{formatDate(o.createdAt)}</div>
                                                </td>
                                                <td>{o.customerName}</td>
                                                <td>{o.restaurantName}</td>
                                                <td><StatusBadge status={o.status} size="sm" /></td>
                                                <td className="text-end">{formatEGP(o.totalPrice)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                <div className="col-xl-4">
                    <section className="dash-panel h-100">
                        <h2 className="section-title">Orders by status</h2>
                        {!stats.data ? (
                            <Pending request={stats} />
                        ) : (
                            STATUSES.map((status) => (
                                <div className="mb-3" key={status}>
                                    <div className="d-flex justify-content-between">
                                        <StatusBadge status={status} size="sm" />
                                        <strong>{count(status)}</strong>
                                    </div>
                                    <progress
                                        className="dash-progress"
                                        value={count(status)}
                                        max={total || 1}
                                        aria-label={`${status} orders`}
                                    />
                                </div>
                            ))
                        )}
                    </section>
                </div>
            </div>

            <section className="dash-panel">
                <div className="d-flex justify-content-between align-items-start gap-2">
                    <h2 className="section-title">{isAdmin ? 'Restaurants' : 'Your restaurants'}</h2>
                    {!isAdmin && <Link to="/manage-restaurants">Manage</Link>}
                </div>
                {!restaurants.data ? (
                    <Pending request={restaurants} />
                ) : list.length === 0 ? (
                    <p className="text-muted mb-0">No restaurants yet.</p>
                ) : (
                    <>
                        <p className="dash-label">
                            {restaurants.data.totalCount} total
                            {allLoaded && `, ${list.filter((r) => r.isActive).length} active`}
                            {list.length > 5 && '. Showing 5.'}
                        </p>
                        <div className="table-responsive">
                            <table className="table align-middle mb-0 text-nowrap">
                                <thead>
                                    <tr className="dash-label">
                                        <th>Name</th><th>Cuisine</th><th>Rating</th><th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {list.slice(0, 5).map((r) => (
                                        <tr key={r.restaurantId}>
                                            <td className="fw-semibold">{r.name}</td>
                                            <td>{r.cuisineCategory}</td>
                                            <td>
                                                {r.reviewCount
                                                    ? `★ ${r.averageRating.toFixed(1)} · ${r.reviewCount} ${r.reviewCount === 1 ? 'review' : 'reviews'}`
                                                    : 'No reviews'}
                                            </td>
                                            <td><StatusBadge status={r.isActive ? 'Active' : 'Inactive'} size="sm" /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </main>
    )
}

export default AdminDashboardPage