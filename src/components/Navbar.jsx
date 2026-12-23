import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLogo } from '../utils/useLogo'
import ThemeToggle from './ThemeToggle'
import './Navbar.css'

const UserIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="8" r="4.5" />
        <path d="M3.5 21c0-4.4 3.8-7 8.5-7s8.5 2.6 8.5 7z" />
    </svg>
)

const ChevronIcon = () => (
    <svg className="profile-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
        <polyline points="6 9 12 15 18 9" />
    </svg>
)

function Navbar() {
    const logo = useLogo()
    const { user, role, isAuthenticated, logout } = useAuth()

    const firstName = user?.fullName?.split(' ')[0] || 'Account'

    const closeNavbar = () => {
        const navbar = document.getElementById('talabatNavbar')

        if (navbar?.classList.contains('show')) {
            window.bootstrap?.Collapse
                .getOrCreateInstance(navbar)
                .hide()
        }
    }

    const navLinkClass = ({ isActive }) =>
        `nav-link ${isActive ? 'active' : ''}`

    return (
        <nav className="navbar navbar-expand-lg talabat-navbar">
            <div className="container talabat-nav-container">

                {/* Logo */}
                <Link className="navbar-brand" to="/" onClick={closeNavbar}>
                    <img src={logo} alt="Talabat" className="talabat-logo" />
                </Link>

                {/* Outside the collapse so it stays visible on mobile */}
                <ThemeToggle />

                {/* Mobile menu button */}
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#talabatNavbar"
                    aria-controls="talabatNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* Navigation links */}
                <div className="collapse navbar-collapse" id="talabatNavbar">

                    <ul className="navbar-nav mx-auto talabat-main-links">

                        {role !== 'Admin' && role !== 'RestaurantOwner' && (
                            <li className="nav-item">
                                <NavLink
                                    to="/"
                                    end
                                    className={navLinkClass}
                                    onClick={closeNavbar}
                                >
                                    Home
                                </NavLink>
                            </li>
                        )}

                        {/* Guest and Customer */}
                        {(!isAuthenticated || role === 'Customer') && (
                            <li className="nav-item">
                                <NavLink
                                    to="/restaurants"
                                    className={navLinkClass}
                                    onClick={closeNavbar}
                                >
                                    Restaurants
                                </NavLink>
                            </li>
                        )}

                        {/* Customer */}
                        {role === 'Customer' && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        to="/cart"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Cart
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/my-orders"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        My Orders
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {/* Restaurant Owner */}
                        {role === 'RestaurantOwner' && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        to="/owner/dashboard"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Dashboard
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/manage-menu-items"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Manage Menu
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/owner/orders"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Orders
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/owner/revenue"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Revenue
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/owner/reviews"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Reviews
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {/* Admin */}
                        {role === 'Admin' && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/dashboard"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Dashboard
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/manage-restaurants"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Restaurants
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/manage-menu-items"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Menu Items
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/orders"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Orders
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/revenue"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Revenue
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/reviews"
                                        className={navLinkClass}
                                        onClick={closeNavbar}
                                    >
                                        Reviews
                                    </NavLink>
                                </li>
                            </>
                        )}

                    </ul>

                    {/* Right side */}
                    <div className="talabat-auth-links">

                        {/* Guest */}
                        {!isAuthenticated && (
                            <>
                                <Link
                                    to="/login"
                                    className="login-link"
                                    onClick={closeNavbar}
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="register-button"
                                    onClick={closeNavbar}
                                >
                                    Register
                                </Link>
                            </>
                        )}

                        {/* Logged-in user */}
                        {isAuthenticated && (
                            <div className="dropdown talabat-profile">

                                <button
                                    type="button"
                                    className="profile-toggle"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    <span className="profile-avatar">
                                        <UserIcon />
                                    </span>

                                    <span className="profile-name">
                                        {firstName}
                                    </span>

                                    <ChevronIcon />
                                </button>

                                <ul className="dropdown-menu dropdown-menu-end profile-menu">

                                    <li className="profile-menu-header">
                                        <strong>{user?.fullName}</strong>
                                        <small>{role}</small>
                                    </li>

                                    {role === 'Customer' && (
                                        <li>
                                            <Link
                                                className="dropdown-item"
                                                to="/profile"
                                                onClick={closeNavbar}
                                            >
                                                My Profile
                                            </Link>
                                        </li>
                                    )}

                                    <li>
                                        <hr className="dropdown-divider" />
                                    </li>

                                    <li>
                                        <button
                                            type="button"
                                            className="dropdown-item profile-logout"
                                            onClick={() => {
                                                closeNavbar()
                                                logout()
                                            }}
                                        >
                                            Log out
                                        </button>
                                    </li>

                                </ul>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar