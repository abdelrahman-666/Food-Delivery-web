import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/Logo.png'
import './Navbar.css'
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, role, isAuthenticated, logout } = useAuth();

    return (
        <nav className="navbar navbar-expand-lg talabat-navbar">
            <div className="container talabat-nav-container">

                <Link className="navbar-brand" to="/">
                    <img src={logo} alt="Talabat" className="talabat-logo" />
                </Link>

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

                <div className="collapse navbar-collapse" id="talabatNavbar">

                    <ul className="navbar-nav mx-auto talabat-main-links">
                        <li className="nav-item">
                            {/* NavLink adds the "active" class automatically */}
                            <NavLink className="nav-link" to="/" end>
                                Home
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/restaurants">
                                Restaurants
                            </NavLink>
                        </li>
                    </ul>

                    <div className="talabat-auth-links">
                        <Link to="/login" className="login-link">
                            Login
                        </Link>

                        <Link to="/register" className="register-button">
                            Register
                        </Link>
                    </div>

                </div>
            </div>
        </nav>
    )
}

export default Navbar