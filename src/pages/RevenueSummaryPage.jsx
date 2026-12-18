import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'

function formatEGP(value) {
    return new Intl.NumberFormat('en-EG', {
        style: 'currency',
        currency: 'EGP',
        maximumFractionDigits: 2,
    }).format(value ?? 0)
}

function RevenueSummaryPage() {
    const { role } = useAuth()

    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchRevenueStats = async () => {
            try {
                const response = await axiosClient.get('/admin/stats/revenue')
                setStats(response.data)
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load revenue statistics. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchRevenueStats()
    }, [])

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-warning" role="status" />
                <p className="mt-3 text-muted">Loading revenue statistics...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">{error}</div>
            </div>
        )
    }

    const totalOrders = stats.ordersByStatus.reduce(
        (total, item) => total + item.count,
        0
    )

    const deliveredOrders =
        stats.ordersByStatus.find((item) => item.status === 'Delivered')?.count ?? 0

    return (
        <div className="container py-5">
            <div className="mb-4">
                <h2 className="fw-bold">Revenue Overview</h2>
                <p className="text-muted">
                    Track revenue and order statistics across your restaurants.
                </p>
            </div>

            {/* Summary cards */}
            <div className="row g-4 mb-5">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <p className="text-muted mb-2">Total Revenue</p>
                            <h3 className="fw-bold text-success mb-0">
                                {formatEGP(stats.totalRevenue)}
                            </h3>
                            <small className="text-muted">From delivered orders</small>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <p className="text-muted mb-2">Total Orders</p>
                            <h3 className="fw-bold mb-0">{totalOrders}</h3>
                            <small className="text-muted">Across all order statuses</small>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <p className="text-muted mb-2">Delivered Orders</p>
                            <h3 className="fw-bold text-primary mb-0">{deliveredOrders}</h3>
                            <small className="text-muted">Successfully completed orders</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Orders by status */}
            <div className="card border-0 shadow-sm mb-5">
                <div className="card-body p-4">
                    <h5 className="fw-bold mb-4">Orders by Status</h5>

                    <div className="row g-3">
                        {stats.ordersByStatus.map((item) => (
                            <div className="col-6 col-md-4 col-lg" key={item.status}>
                                <div className="bg-light rounded p-3 h-100">
                                    <p className="text-muted small mb-2">{item.status}</p>
                                    <h4 className="fw-bold mb-0">{item.count}</h4>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Revenue per restaurant - Admin only */}
            {role === 'Admin' && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                        <h5 className="fw-bold mb-4">Revenue per Restaurant</h5>

                        {stats.revenuePerRestaurant.length === 0 ? (
                            <p className="text-muted mb-0">
                                No restaurant revenue data available.
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Restaurant</th>
                                            <th>Restaurant ID</th>
                                            <th className="text-end">Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.revenuePerRestaurant.map((restaurant) => (
                                            <tr key={restaurant.restaurantId}>
                                                <td className="fw-semibold">
                                                    {restaurant.restaurantName}
                                                </td>
                                                <td>{restaurant.restaurantId}</td>
                                                <td className="text-end fw-semibold">
                                                    {formatEGP(restaurant.revenue)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default RevenueSummaryPage
