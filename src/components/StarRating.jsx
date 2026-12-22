import { useId, useState } from 'react'
import './StarRating.css'

const STARS = [1, 2, 3, 4, 5]
const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

function Star({ filled }) {
    return (
        <svg
            className={`star-rating__icon${filled ? ' star-rating__icon--filled' : ''}`}
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
        >
            <path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.45 1.07 6.27L12 17.16l-5.62 2.96 1.07-6.27L2.9 9.4l6.3-.9z" />
        </svg>
    )
}

function StarRating({
    rating = 0,
    onChange,
    readOnly = false,
    disabled = false,
    showValue = false,
}) {
    const name = useId()
    const [hovered, setHovered] = useState(0)

    if (readOnly) {
        const rounded = Math.round(rating)

        return (
            <span className="star-rating" role="img" aria-label={`Rated ${rating} out of 5`}>
                {STARS.map((star) => (
                    <Star key={star} filled={star <= rounded} />
                ))}
                {showValue && (
                    <span className="star-rating__value" aria-hidden="true">
                        {Number(rating).toFixed(1)}
                    </span>
                )}
            </span>
        )
    }

    // While the mouse is over a star, preview that rating
    const shown = disabled ? rating : hovered || rating

    return (
        <div className="star-rating star-rating--input">
            <div
                className="star-rating__choices"
                role="radiogroup"
                aria-label="Your rating"
                onMouseLeave={() => setHovered(0)}
            >
                {STARS.map((star) => (
                    <label
                        key={star}
                        className="star-rating__choice"
                        onMouseEnter={() => setHovered(star)}
                    >
                        <input
                            type="radio"
                            className="visually-hidden"
                            name={name}
                            value={star}
                            checked={rating === star}
                            disabled={disabled}
                            onChange={() => onChange(star)}
                        />
                        <Star filled={star <= shown} />
                        <span className="visually-hidden">
                            {star} out of 5, {WORDS[star]}
                        </span>
                    </label>
                ))}
            </div>

            <span className="star-rating__word" aria-hidden="true">
                {shown ? `${WORDS[shown]} · ${shown}/5` : 'Tap a star to rate'}
            </span>
        </div>
    )
}

export default StarRating