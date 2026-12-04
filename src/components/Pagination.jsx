import React from "react";
import "../components/Pagination.css";

const ALIGNMENTS = ["start", "center", "end"];
const SIZES = ["sm", "md"];

const range = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);

function getPageItems(current, total, siblingCount) {
    const maxVisible = siblingCount * 2 + 5;
    if (total <= maxVisible) return range(1, total);

    const left = Math.max(current - siblingCount, 1);
    const right = Math.min(current + siblingCount, total);
    const showLeftDots = left > 2;
    const showRightDots = right < total - 1;
    const edgeCount = 3 + siblingCount * 2;

    if (!showLeftDots && showRightDots) {
        return [...range(1, edgeCount), "ellipsis-right", total];
    }
    if (showLeftDots && !showRightDots) {
        return [1, "ellipsis-left", ...range(total - edgeCount + 1, total)];
    }
    return [1, "ellipsis-left", ...range(left, right), "ellipsis-right", total];
}

function Chevron({ direction }) {
    return (
        <svg
            className="tb-pagination__icon"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            aria-hidden="true"
            focusable="false"
        >
            <path
                d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function Pagination({
    currentPage = 1,
    totalPages = 0,
    onPageChange,
    siblingCount = 1,
    align = "center",
    size = "md",
    className = "",
    ariaLabel = "Pagination",
}) {
    const total = Math.floor(Number(totalPages));
    if (!Number.isFinite(total) || total < 1) return null;

    const requested = Math.floor(Number(currentPage)) || 1;
    const current = Math.min(Math.max(requested, 1), total);
    const siblings = Math.max(0, Math.floor(Number(siblingCount)) || 0);

    const isFirst = current === 1;
    const isLast = current === total;
    const items = getPageItems(current, total, siblings);

    const goTo = (page) => {
        if (page < 1 || page > total || page === current) return;
        if (typeof onPageChange === "function") onPageChange(page);
    };

    const classes = [
        "tb-pagination",
        `tb-pagination--${ALIGNMENTS.includes(align) ? align : "center"}`,
        `tb-pagination--${SIZES.includes(size) ? size : "md"}`,
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className={classes} role="navigation" aria-label={ariaLabel}>
            <ul className="tb-pagination__list">
                <li className="tb-pagination__item tb-pagination__item--nav">
                    <button
                        type="button"
                        className="tb-pagination__link tb-pagination__link--nav"
                        onClick={() => goTo(current - 1)}
                        disabled={isFirst}
                        aria-label="Previous page"
                    >
                        <Chevron direction="left" />
                        <span className="tb-pagination__label">Previous</span>
                    </button>
                </li>

                {items.map((item) => {
                    if (typeof item === "string") {
                        return (
                            <li
                                key={item}
                                className="tb-pagination__item tb-pagination__item--ellipsis"
                                aria-hidden="true"
                            >
                                <span className="tb-pagination__ellipsis">&hellip;</span>
                            </li>
                        );
                    }

                    const isActive = item === current;
                    return (
                        <li
                            key={item}
                            className={`tb-pagination__item${isActive ? " tb-pagination__item--active" : ""
                                }`}
                        >
                            <button
                                type="button"
                                className="tb-pagination__link"
                                onClick={() => goTo(item)}
                                aria-label={`Page ${item}`}
                                aria-current={isActive ? "page" : undefined}
                            >
                                {item}
                            </button>
                        </li>
                    );
                })}

                {/* Shown only on small screens, where the other page numbers are hidden */}
                <li
                    className="tb-pagination__item tb-pagination__item--summary"
                    aria-hidden="true"
                >
                    of {total}
                </li>

                <li className="tb-pagination__item tb-pagination__item--nav">
                    <button
                        type="button"
                        className="tb-pagination__link tb-pagination__link--nav"
                        onClick={() => goTo(current + 1)}
                        disabled={isLast}
                        aria-label="Next page"
                    >
                        <span className="tb-pagination__label">Next</span>
                        <Chevron direction="right" />
                    </button>
                </li>
            </ul>
        </div>
    );
}

export default Pagination;