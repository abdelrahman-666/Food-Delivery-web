import React from "react";
import "../components/StatusBadge.css";

const STATUS_CONFIG = {
    // Order statuses
    pending: { label: "Pending", variant: "warning" },
    preparing: { label: "Preparing", variant: "brand" },
    outfordelivery: { label: "Out for Delivery", variant: "info" },
    delivered: { label: "Delivered", variant: "success" },
    cancelled: { label: "Cancelled", variant: "danger" },
    canceled: { label: "Cancelled", variant: "danger" }, // US spelling

    // Restaurant statuses
    active: { label: "Active", variant: "success" },
    inactive: { label: "Inactive", variant: "neutral" },

    // Menu item statuses
    available: { label: "Available", variant: "success" },
    unavailable: { label: "Unavailable", variant: "danger" },
};

const SIZES = ["sm", "md"];

// "Pending" -> "pending", "OutForDelivery" -> "outfordelivery"
function toLookupKey(status) {
    return String(status).toLowerCase().replace(/[\s_-]/g, "");
}

// Makes unknown statuses readable: "OnHold" -> "On Hold", "on_hold" -> "on hold"
function toReadableText(status) {
    return String(status)
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .trim();
}

function StatusBadge({ status, className = "", size = "md" }) {
    const hasStatus =
        status !== undefined && status !== null && String(status).trim() !== "";

    const known = hasStatus ? STATUS_CONFIG[toLookupKey(status)] : undefined;

    // Unknown or missing statuses get a neutral badge instead of crashing
    const variant = known ? known.variant : "neutral";
    const label = known
        ? known.label
        : hasStatus
            ? toReadableText(status)
            : "Unknown";

    const safeSize = SIZES.includes(size) ? size : "md";

    const classes = [
        "status-badge",
        `status-badge--${variant}`,
        `status-badge--${safeSize}`,
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return <span className={classes}>{label}</span>;
}

export default StatusBadge;