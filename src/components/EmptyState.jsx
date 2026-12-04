import React from "react";
import "../components/EmptyState.css";

/**
 * Reusable "nothing to show" message.
 *
 * Props
 * - title       Main heading (default: "Nothing here yet").
 * - message     Supporting text under the heading (optional).
 * - icon        Any React node: an emoji, an <svg>, an icon component (optional).
 * - actionText  Button label (optional).
 * - onAction    Function called when the button is clicked (optional).
 * - className   Extra classes for spacing, e.g. "my-5" (optional).
 *
 * The button only appears when BOTH actionText and onAction are provided.
 *
 * Example:
 *   <EmptyState
 *     icon="🍽️"
 *     title="No restaurants found"
 *     message="Try a different search or clear your filters."
 *     actionText="Clear filters"
 *     onAction={handleClearFilters}
 *   />
 */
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