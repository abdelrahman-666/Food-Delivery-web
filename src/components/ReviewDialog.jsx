import { useEffect, useId, useRef } from 'react'
import ReviewForm from './ReviewForm.jsx'
import './ReviewDialog.css'

// A native <dialog> keeps keyboard focus inside and supports the Escape key
function ReviewDialog({ orderId, restaurantName, onClose, onSubmitted }) {
    const dialogRef = useRef(null)
    const openerRef = useRef(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = dialogRef.current
        openerRef.current ??= document.activeElement
        if (!dialog.open) dialog.showModal()

        // Give focus back to the button that opened the dialog
        return () => openerRef.current?.focus()
    }, [])

    return (
        <dialog
            ref={dialogRef}
            className="review-dialog"
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault()
                onClose()
            }}
        >
            <header className="review-dialog__header">
                <div>
                    <h2 id={titleId} className="review-dialog__title">
                        How was your order?
                    </h2>
                    <p className="review-dialog__subtitle">
                        {restaurantName}, order #{orderId}
                    </p>
                </div>
                <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </header>

            <div className="review-dialog__body">
                <ReviewForm orderId={orderId} onSubmitted={onSubmitted} />
            </div>
        </dialog>
    )
}

export default ReviewDialog