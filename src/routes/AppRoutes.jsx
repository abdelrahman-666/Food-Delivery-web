import { Routes, Route } from 'react-router-dom'
import HomePage from '../pages/HomePage'

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />

            {/* Feature routes will be added here */}
        </Routes>
    )
}

export default AppRoutes