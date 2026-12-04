import React, { useEffect, useId, useRef } from "react";
import "../components/ConfirmModal.css";

function ConfirmModal({
    show,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "danger",
}) {
    const dialogRef = useRef(null);
    const cancelButtonRef = useRef(null);

    // Unique ids so screen readers can read the title and message
    const uniqueId = useId();
    const titleId = `${uniqueId}-title`;
    const messageId = `${uniqueId}-message`;

    // Only "primary" or "danger" are allowed; anything else becomes "danger"
    const safeVariant = variant === "primary" ? "primary" : "danger";

    const handleCancel = () => {
        if (onCancel) onCancel();
    };

    const handleConfirm = () => {
        if (onConfirm) onConfirm();
    };

    // When the modal opens: lock page scrolling, move focus into the modal,
    // and give focus back to the previous element when it closes.
    useEffect(() => {
        if (!show) return undefined;

        const previouslyFocused = document.activeElement;
        document.body.classList.add("confirm-modal-open");

        // Focus Cancel first so a quick Enter press never confirms by accident
        if (cancelButtonRef.current) cancelButtonRef.current.focus();

        return () => {
            document.body.classList.remove("confirm-modal-open");
            if (previouslyFocused && previouslyFocused.focus) {
                previouslyFocused.focus();
            }
        };
    }, [show]);

    // Keyboard: Escape closes the modal, Tab stays inside the modal
    useEffect(() => {
        if (!show) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                handleCancel();
                return;
            }

            if (event.key !== "Tab" || !dialogRef.current) return;

            const buttons = dialogRef.current.querySelectorAll("button:not([disabled])");
            const firstButton = buttons[0];
            const lastButton = buttons[buttons.length - 1];

            if (event.shiftKey && document.activeElement === firstButton) {
                event.preventDefault();
                lastButton.focus();
            } else if (!event.shiftKey && document.activeElement === lastButton) {
                event.preventDefault();
                firstButton.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, onCancel]);

    // Render nothing when the modal is hidden
    if (!show) return null;

    return (
        // Clicking the dark backdrop closes the modal
        <div className="confirm-modal__backdrop" onClick={handleCancel}>
            <div
                ref={dialogRef}
                className="confirm-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={messageId}
                // Clicks inside the modal must not reach the backdrop
                onClick={(event) => event.stopPropagation()}
            >
                <div className="confirm-modal__header">
                    <h2 id={titleId} className="confirm-modal__title">
                        {title}
                    </h2>

                    <button
                        type="button"
                        className="confirm-modal__close"
                        onClick={handleCancel}
                        aria-label="Close dialog"
                    >
                        <svg
                            viewBox="0 0 16 16"
                            width="16"
                            height="16"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path
                                d="M3 3l10 10M13 3L3 13"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>

                <p id={messageId} className="confirm-modal__message">
                    {message}
                </p>

                <div className="confirm-modal__footer">
                    <button
                        ref={cancelButtonRef}
                        type="button"
                        className="btn confirm-modal__button confirm-modal__button--cancel"
                        onClick={handleCancel}
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        className={`btn confirm-modal__button confirm-modal__button--${safeVariant}`}
                        onClick={handleConfirm}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;