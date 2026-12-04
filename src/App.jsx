import './App.css'
import Navbar from './components/Navbar'
import { ToastContainer } from 'react-toastify'

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Welcome to Talabat</h1>
        <p>Food ordering and delivery platform</p>
      </main>

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </div>
  )
}

export default App
