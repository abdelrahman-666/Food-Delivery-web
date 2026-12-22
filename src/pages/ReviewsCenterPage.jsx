import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import StarRating from '../components/StarRating'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/format'
import { notifyError } from '../utils/Toast'
import './ReviewsCenterPage.css'

const PAGE_SIZE = 10

// The API caps pageSize at 50, so read every page to get complete figures
async function fetchAll(url) {
    const items = []
    let page = 1
    let totalPages
    do {
        const { data } = await axiosClient.get(url, { params: { page, pageSize: 50 } })
        items.push(...data.items)
        totalPages = data.totalPages
        page += 1
    } while (page <= totalPages)
    return items
}

function useAll(url) {
    const [state, setState] = useState({ data: null, failed: false })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let cancelled = false
        fetchAll(url)
            .then((data) => !cancelled && setState({ data, failed: false }))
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

function Waiting({ request, message }) {
    if (!request.failed) return <Spinner message={message} />
    return (
        <EmptyState
            title="This could not be loaded"
            message="Check your connection, then try again."
            actionText="Try again"
            onAction={request.retry}
        />
    )
}

// Rendered with key={restaurantId}, so filter, page and data reset on every switch
function Reputation({ restaurant }) {
    const request = useAll(`/restaurants/${restaurant.restaurantId}/reviews`)
    const [filter, setFilter] = useState(0)
    const [page, setPage] = useState(1)

    if (!request.data) return <Waiting request={request} message="Loading reviews..." />

    const reviews = [...new Map(request.data.map((r) => [r.reviewId, r])).values()]
    const total = reviews.length
    const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0
    const shown = filter ? reviews.filter((r) => r.rating === filter) : reviews
    const totalPages = Math.ceil(shown.length / PAGE_SIZE)

    const choose = (stars) => {
        setFilter(stars)
        setPage(1)
    }

    return (
        <>
            <section className="rc-profile" aria-label="Restaurant rating overview">
                <div>
                    <h2 className="rc-profile__name">{restaurant.name}</h2>
                    <p className="rc-profile__meta">{restaurant.cuisineCategory}</p>
                    <StatusBadge status={restaurant.isActive ? 'Active' : 'Inactive'} size="sm" />
                </div>
                <div className="rc-score">
                    <strong>{total ? average.toFixed(1) : 'New'}</strong>
                    {total > 0 && <StarRating rating={Number(average.toFixed(1))} readOnly />}
                    <span>
                        {total} {total === 1 ? 'review' : 'reviews'}
                    </span>
                </div>
                <ul className="rc-bars">
                    {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviews.filter((r) => r.rating === stars).length
                        return (
                            <li key={stars}>
                                <button
                                    type="button"
                                    aria-pressed={filter === stars}
                                    aria-label={`Show ${stars} star reviews, ${count} in total`}
                                    onClick={() => choose(filter === stars ? 0 : stars)}
                                >
                                    <span>{stars} star</span>
                                    <progress value={count} max={total || 1} />
                                    <span>{count}</span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            </section>

            <section aria-label="Customer reviews">
                <header className="rc-feed__header">
                    <h2>{filter ? `${filter}-star reviews` : 'All reviews'}</h2>
                    <p aria-live="polite">{shown.length} shown, newest first</p>
                    {filter > 0 && (
                        <button type="button" onClick={() => choose(0)}>
                            Clear filter
                        </button>
                    )}
                </header>

                {shown.length === 0 ? (
                    <EmptyState
                        title={total ? 'No reviews with this rating' : 'No reviews yet'}
                        message={
                            total
                                ? 'Choose another rating to keep reading.'
                                : 'Reviews appear here after customers rate delivered orders.'
                        }
                    />
                ) : (
                    <ol className="rc-feed">
                        {shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => (
                            <li key={r.reviewId} className="rc-review">
                                <div className="rc-review__who">
                                    <h3>{r.customerName}</h3>
                                    <time dateTime={r.createdAt}>{formatDate(r.createdAt)}</time>
                                    <span>Order #{r.orderId}</span>
                                </div>
                                <div>
                                    <StarRating rating={r.rating} readOnly />
                                    <p className={r.comment ? undefined : 'rc-review__none'}>
                                        {r.comment || 'Rated without a written comment.'}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                )}
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </section>
        </>
    )
}

function ReviewsCenterPage() {
    const isAdmin = useAuth().role === 'Admin'
    const restaurants = useAll('/restaurants/manage')
    const [selectedId, setSelectedId] = useState(null)
    const list = restaurants.data ?? []
    const selected = list.find((r) => r.restaurantId === selectedId) ?? list[0]

    return (
        <main className="page-container rc">
            <header className="rc-masthead">
                <div>
                    <h1>Reviews Center</h1>
                    <p>
                        {isAdmin
                            ? 'Read what customers are saying about any restaurant on the platform.'
                            : 'Read what customers are saying about your restaurants.'}
                    </p>
                </div>
                {isAdmin && selected && (
                    <label className="rc-select">
                        Restaurant
                        <select
                            className="form-select"
                            value={selected.restaurantId}
                            onChange={(e) => setSelectedId(Number(e.target.value))}
                        >
                            {list.map((r) => (
                                <option key={r.restaurantId} value={r.restaurantId}>
                                    {r.name} ({r.cuisineCategory}){r.isActive ? '' : ', inactive'}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </header>

            {!restaurants.data ? (
                <Waiting request={restaurants} message="Loading restaurants..." />
            ) : !selected ? (
                <EmptyState
                    title="No restaurants available"
                    message="Reviews will appear once there is a restaurant to show."
                />
            ) : (
                // Admins see the chosen restaurant; owners see all of their own
                (isAdmin ? [selected] : list).map((r) => (
                    <div className="mb-5" key={r.restaurantId}>
                        <Reputation restaurant={r} />
                    </div>
                ))
            )}
        </main>
    )
}

export default ReviewsCenterPage