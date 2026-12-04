import './App.css'
import Navbar from './components/Navbar'

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Welcome to Talabat</h1>
        <p>Food ordering and delivery platform</p>
      </main>
    </div>
  )
}

export default App