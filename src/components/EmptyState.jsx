import React from "react";
import "../components/EmptyState.css";

function EmptyState({
    title = "Nothing here yet",
    message,
    icon,
    actionText,
    onAction,
    className = "",
}) {
    const showAction = Boolean(actionText) && typeof onAction === "function";
    const classes = ["empty-state", className].filter(Boolean).join(" ");

    return (
        <div className={classes}>
            {icon && (
                // The icon is decorative, so screen readers skip it
                <div className="empty-state__icon" aria-hidden="true">
                    {icon}
                </div>
            )}

            <h2 className="empty-state__title">{title}</h2>

            {message && <p className="empty-state__message">{message}</p>}

            {showAction && (
                <button
                    type="button"
                    className="btn empty-state__button"
                    onClick={onAction}
                >
                    {actionText}
                </button>
            )}
        </div>
    );
}

export default EmptyState;