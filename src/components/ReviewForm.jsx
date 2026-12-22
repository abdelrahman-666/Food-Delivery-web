import { useId, useState } from 'react'
import axiosClient from '../api/axiosClient.js'
import StarRating from './StarRating.jsx'
import { notifySuccess, notifyError } from '../utils/Toast.js'
import './ReviewForm.css'

const MAX_COMMENT_LENGTH = 1000

function ReviewForm({ orderId, onSubmitted }) {
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const commentId = useId()
    const hintId = `${commentId}-hint`
    const nearLimit = comment.length >= MAX_COMMENT_LENGTH - 100

    function handleRatingChange(value) {
        setRating(value)
        setError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        if (submitting) return

        if (rating < 1) {
            setError('Choose a star rating before submitting.')
            return
        }

        setSubmitting(true)
        setError('')

        try {
            await axiosClient.post('/reviews', {
                orderId,
                rating,
                comment: comment.trim() || null,
            })
            notifySuccess('Review submitted')
            setRating(0)
            setComment('')
            onSubmitted?.(orderId)
        } catch (requestError) {
            notifyError(requestError)
            setError('Your review was not submitted. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form className="review-form" onSubmit={handleSubmit} noValidate>
            <div className="review-form__rating">
                <StarRating rating={rating} onChange={handleRatingChange} disabled={submitting} />
            </div>

            {error && (
                <p className="review-form__error" role="alert">
                    {error}
                </p>
            )}

            <label htmlFor={commentId} className="review-form__label">
                Tell us more <span>(optional)</span>
            </label>
            <textarea
                id={commentId}
                className="review-form__textarea"
                rows={4}
                maxLength={MAX_COMMENT_LENGTH}
                placeholder="How was the food, packaging and delivery?"
                aria-describedby={hintId}
                value={comment}
                disabled={submitting}
                onChange={(event) => setComment(event.target.value)}
            />
            <div id={hintId} className="review-form__hint">
                <span>Other customers will see your review.</span>
                <span className={nearLimit ? 'review-form__count--near' : undefined}>
                    {comment.length}/{MAX_COMMENT_LENGTH}
                </span>
            </div>

            <button type="submit" className="btn review-form__submit" disabled={submitting}>
                {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                {submitting ? 'Submitting review...' : 'Submit review'}
            </button>
        </form>
    )
}

export default ReviewForm