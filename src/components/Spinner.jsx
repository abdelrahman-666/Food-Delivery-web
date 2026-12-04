import React from "react";
import "../components/Spinner.css";

const SIZES = { sm: 120, md: 180, lg: 240 };
const DEFAULT_MESSAGE = "Preparing something delicious...";

function Spinner({
    message = DEFAULT_MESSAGE,
    size = "md",
    fullscreen = false,
    className = "",
}) {
    const width = typeof size === "number" ? size : SIZES[size] || SIZES.md;
    const classes = [
        "tb-spinner",
        fullscreen ? "tb-spinner--fullscreen" : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div
            className={classes}
            role="status"
            aria-live="polite"
            style={{ "--tb-spinner-size": `${width}px` }}
        >
            <svg
                className="tb-spinner__art"
                viewBox="0 0 200 160"
                aria-hidden="true"
                focusable="false"
            >
                <ellipse className="tb-spinner__shadow" cx="100" cy="143" rx="60" ry="6" />

                <g className="tb-spinner__plate-group">
                    {/* Plate */}
                    <ellipse className="tb-spinner__plate-base" cx="100" cy="128" rx="66" ry="15" />
                    <ellipse className="tb-spinner__plate-rim" cx="100" cy="123" rx="66" ry="15" />
                    <ellipse className="tb-spinner__plate-ring" cx="100" cy="123" rx="55" ry="11.5" />
                    <ellipse className="tb-spinner__plate-well" cx="100" cy="123" rx="47" ry="9.5" />

                    {/* Burger (back, center) */}
                    <g transform="translate(100 121) scale(0.9)">
                        <g className="tb-spinner__food tb-spinner__food--burger">
                            <rect x="-19" y="-7" width="38" height="7" rx="3.5" fill="#F2B263" />
                            <rect x="-21" y="-14" width="42" height="7" rx="3.5" fill="#5A4636" />
                            <rect x="-20" y="-18.5" width="40" height="5" rx="2.5" fill="#6DBE75" />
                            <path d="M-19 -18 a19 15 0 0 1 38 0 Z" fill="#F2B263" />
                            <g fill="#FFF8EC">
                                <ellipse cx="-8" cy="-26" rx="2.2" ry="1.1" transform="rotate(-20 -8 -26)" />
                                <ellipse cx="1" cy="-29.5" rx="2.2" ry="1.1" />
                                <ellipse cx="9" cy="-25" rx="2.2" ry="1.1" transform="rotate(20 9 -25)" />
                            </g>
                        </g>
                    </g>

                    {/* Pizza slice (front left) */}
                    <g transform="translate(72 126) rotate(-6) scale(0.9)">
                        <g className="tb-spinner__food tb-spinner__food--pizza">
                            <path
                                d="M-15 -28 L15 -28 L0 -1 Z"
                                fill="#FFCF66"
                                stroke="#FFCF66"
                                strokeWidth="3"
                                strokeLinejoin="round"
                            />
                            <rect x="-18" y="-35" width="36" height="9" rx="4.5" fill="#E7A24B" />
                            <circle className="tb-spinner__orange" cx="-5" cy="-19" r="3.4" />
                            <circle className="tb-spinner__orange" cx="6" cy="-17" r="3" />
                            <circle className="tb-spinner__orange" cx="0" cy="-8" r="2.6" />
                        </g>
                    </g>

                    {/* Fries (front right) */}
                    <g transform="translate(128 126) scale(0.9)">
                        <g className="tb-spinner__food tb-spinner__food--fries">
                            <g fill="#FFD36B">
                                <rect x="-12" y="-34" width="4.4" height="26" rx="1.6" />
                                <rect x="-6.6" y="-39" width="4.4" height="31" rx="1.6" />
                                <rect x="-1.2" y="-35" width="4.4" height="27" rx="1.6" />
                                <rect x="4.2" y="-40" width="4.4" height="32" rx="1.6" />
                                <rect x="9.4" y="-33" width="4.4" height="25" rx="1.6" />
                            </g>
                            <path className="tb-spinner__orange" d="M-15 -16 H15 L12 0 H-12 Z" />
                            <path d="M-14.1 -11 H14.1 L13.1 -6 H-13.1 Z" fill="#FFFFFF" opacity="0.92" />
                        </g>
                    </g>
                </g>
            </svg>

            {message ? (
                <p className="tb-spinner__message">{message}</p>
            ) : (
                <span className="tb-spinner__sr-only">Loading</span>
            )}
        </div>
    );
}

export default Spinner;