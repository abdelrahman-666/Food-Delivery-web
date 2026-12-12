import { Link } from 'react-router-dom'

function ForbiddenPage() {
  return (
    <main className="container py-5 text-center">
      <h1 className="display-5 fw-bold mb-3">403 - Access Denied</h1>
      <p className="text-muted mb-4">
        You do not have permission to view this page.
      </p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </main>
  )
}

export default ForbiddenPage