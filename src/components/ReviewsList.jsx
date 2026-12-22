import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient.js'
import Pagination from './Pagination.jsx'
import StarRating from './StarRating.jsx'
import './ReviewsList.css'

const PAGE_SIZE = 10
const LONG_COMMENT = 240

function getInitials(name = '') {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')
}

function formatDate(value) {
    return new Date(value).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function ReviewCard({ review }) {
    const [expanded, setExpanded] = useState(false)
    const comment = review.comment ?? ''
    const isLong = comment.length > LONG_COMMENT || comment.split('\n').length > 4

    return (
        <li className="review-card">
            <div className="review-card__header">
                <span className="review-card__avatar" aria-hidden="true">
                    {getInitials(review.customerName)}
                </span>
                <div className="review-card__who">
                    <h3 className="review-card__name">{review.customerName}</h3>
                    <time className="review-card__date" dateTime={review.createdAt}>
                        {formatDate(review.createdAt)}
                    </time>
                </div>
            </div>

            <StarRating rating={review.rating} readOnly showValue />

            {comment && (
                <p
                    className={`review-card__comment${isLong && !expanded ? ' review-card__comment--clamped' : ''}`}
                >
                    {comment}
                </p>
            )}

            {isLong && (
                <button
                    type="button"
                    className="review-card__toggle"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? 'Show less' : 'Read more'}
                </button>
            )}
        </li>
    )
}

function SkeletonCards() {
    return (
        <div className="reviews" role="status">
            <span className="visually-hidden">Loading reviews</span>
            <div className="reviews__grid" aria-hidden="true">
                {[1, 2].map((item) => (
                    <div key={item} className="review-card">
                        <div className="review-card__header">
                            <span className="review-card__avatar review-skeleton" />
                            <span className="review-skeleton review-skeleton--name" />
                        </div>
                        <span className="review-skeleton review-skeleton--line" />
                        <span className="review-skeleton review-skeleton--line review-skeleton--short" />
                    </div>
                ))}
            </div>
        </div>
    )
}

function ReviewsList({ restaurantId, averageRating }) {
    const [selected, setSelected] = useState({ restaurantId, page: 1 })
    const [result, setResult] = useState({ key: '', restaurantId: null, data: null, failed: false })
    const [retryCount, setRetryCount] = useState(0)

    // A different restaurant always starts on page 1
    const page = selected.restaurantId === restaurantId ? selected.page : 1

    // We are loading until the stored result matches what was asked for
    const requestKey = `${restaurantId}-${page}-${retryCount}`
    const loading = result.key !== requestKey

    useEffect(() => {
        let cancelled = false

        async function loadReviews() {
            try {
                const res = await axiosClient.get(`/restaurants/${restaurantId}/reviews`, {
                    params: { page, pageSize: PAGE_SIZE },
                })
                if (!cancelled) {
                    setResult({ key: requestKey, restaurantId, data: res.data, failed: false })
                }
            } catch {
                // The error is shown in place, so no toast is needed
                if (!cancelled) {
                    setResult({ key: requestKey, restaurantId, data: null, failed: true })
                }
            }
        }

        loadReviews()

        return () => {
            cancelled = true
        }
    }, [restaurantId, page, requestKey])

    if (result.failed && !loading) {
        return (
            <div className="reviews-state" role="alert">
                <span className="reviews-state__icon" aria-hidden="true">!</span>
                <h3 className="reviews-state__title">Reviews did not load</h3>
                <p className="reviews-state__text">Check your connection and try again.</p>
                <button
                    type="button"
                    className="reviews-state__button"
                    onClick={() => setRetryCount((count) => count + 1)}
                >
                    Try again
                </button>
            </div>
        )
    }

    // While changing pages, keep the old cards on screen so the page does not jump
    if (!result.data || result.restaurantId !== restaurantId) {
        return <SkeletonCards />
    }

    const { items, totalCount, totalPages } = result.data

    if (totalCount === 0) {
        return (
            <div className="reviews-state">
                <span className="reviews-state__icon" aria-hidden="true">★</span>
                <h3 className="reviews-state__title">No reviews yet</h3>
                <p className="reviews-state__text">
                    Reviews appear here after customers rate a delivered order.
                </p>
            </div>
        )
    }

    return (
        <div className="reviews" aria-busy={loading}>
            <div className="reviews__summary">
                {averageRating > 0 && (
                    <>
                        <strong className="reviews__score">{Number(averageRating).toFixed(1)}</strong>
                        <StarRating rating={Number(Number(averageRating).toFixed(1))} readOnly />
                    </>
                )}
                <span className="reviews__count">
                    {totalCount} {totalCount === 1 ? 'review' : 'reviews'}
                </span>
            </div>

            <ul className={`reviews__grid${loading ? ' reviews__grid--loading' : ''}`}>
                {items.map((review) => (
                    <ReviewCard key={review.reviewId} review={review} />
                ))}
            </ul>

            {totalPages > 1 && (
                <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={(newPage) => setSelected({ restaurantId, page: newPage })}
                    ariaLabel="Reviews pages"
                    size="sm"
                />
            )}
        </div>
    )
}

export default ReviewsList