import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section className="text-center">
      <h1 className="text-2xl font-semibold mb-2">Page not found</h1>
      <p className="text-gray-600 mb-4">The page you are looking for doesn’t exist.</p>
      <Link to="/" className="text-indigo-600 hover:underline">Go home</Link>
    </section>
  )
}

export default NotFound


