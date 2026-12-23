import './App.css'
import { useTheme } from './context/ThemeContext'
import Navbar from './components/Navbar'
import AppRoutes from './routes/AppRoutes'
import { ToastContainer } from 'react-toastify'

function App() {
  const { theme } = useTheme()

  return (
    <div className="app">
      <Navbar />

      <AppRoutes />

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme={theme}
      />
    </div>
  )
}

export default App