import React, { useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

function App() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [posterUrl, setPosterUrl] = useState('')

  const [loginForm, setLoginForm] = useState({
    username: 'admin',
    password: 'password123'
  })

  const [form, setForm] = useState({
    title: '',
    director: '',
    genre: '',
    release_year: '',
    rating: ''
  })

  const sakuraBorder = 'border-2 border-pink-200'

  const fetchMovies = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE}/movies`)
      const data = await res.json()
      setMovies(data)
    } catch (err) {
      console.error(err)
      setError('Failed to fetch movies')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMovies()
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginForm)
      })

      if (!res.ok) {
        throw new Error('Invalid credentials')
      }

      const data = await res.json()
      setToken(data.token)
      setIsLoggedIn(true)
    } catch (err) {
      setError(err.message || 'Login failed')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm({
      title: '',
      director: '',
      genre: '',
      release_year: '',
      rating: ''
    })
    setPosterUrl('')
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!isLoggedIn) {
      setError('Please log in to add or edit movies.')
      return
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `${API_BASE}/movies/${editingId}` : `${API_BASE}/movies`

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          release_year: Number(form.release_year),
          rating: Number(form.rating)
        })
      })

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}))
        throw new Error(errBody.message || 'Failed to save movie')
      }

      await fetchMovies()
      resetForm()
    } catch (err) {
      setError(err.message || 'Error submitting form')
    }
  }

  const handleEdit = (movie) => {
    setEditingId(movie.id)
    setForm({
      title: movie.title,
      director: movie.director,
      genre: movie.genre,
      release_year: movie.release_year,
      rating: movie.rating
    })
    setPosterUrl('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!isLoggedIn) {
      setError('Please log in to delete movies.')
      return
    }
    if (!confirm('Delete this movie?')) return

    try {
      const res = await fetch(`${API_BASE}/movies/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}))
        throw new Error(errBody.message || 'Failed to delete movie')
      }

      await fetchMovies()
    } catch (err) {
      setError(err.message || 'Error deleting movie')
    }
  }

  const handleFetchPoster = async () => {
    if (!form.title) {
      setError('Enter a title first to fetch an image.')
      return
    }
    setError('')
    try {
      const params = new URLSearchParams({ title: form.title })
      const res = await fetch(`${API_BASE}/movies/search-image?${params.toString()}`)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Could not find image')
      }
      setPosterUrl(data.poster)
    } catch (err) {
      setError(err.message || 'Failed to fetch poster')
    }
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="sakura-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-pink-700 flex items-center gap-2">
              🌸 Sakura Movies
            </h1>
            <p className="text-sm sm:text-base text-pink-700/80 mt-1">
              A soft pink movie catalog with full CRUD, JWT auth & poster fetch.
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <span className="inline-flex items-center rounded-full bg-pink-100 px-3 py-1 text-xs font-medium text-pink-700">
              Node + Express + MySQL + React + Tailwind
            </span>
          </div>
        </header>

        {/* Auth & Form */}
        <div className="grid md:grid-cols-[1.1fr_0.9fr] gap-6">
          {/* Movie form */}
          <section className={`sakura-card p-6 sm:p-7 space-y-4 ${sakuraBorder}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-pink-700">
                {editingId ? 'Edit Movie' : 'Add a New Movie'}
              </h2>
              {editingId && (
                <button
                  onClick={resetForm}
                  className="text-xs text-pink-600 hover:underline"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  Title
                </label>
                <input
                  className="sakura-input"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Your Name"
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-pink-700 mb-1">
                    Director
                  </label>
                  <input
                    className="sakura-input"
                    name="director"
                    value={form.director}
                    onChange={handleChange}
                    placeholder="e.g. Makoto Shinkai"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-pink-700 mb-1">
                    Genre
                  </label>
                  <input
                    className="sakura-input"
                    name="genre"
                    value={form.genre}
                    onChange={handleChange}
                    placeholder="e.g. Animation"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-pink-700 mb-1">
                    Release Year
                  </label>
                  <input
                    className="sakura-input"
                    type="number"
                    name="release_year"
                    value={form.release_year}
                    onChange={handleChange}
                    min="1900"
                    max="2100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-pink-700 mb-1">
                    Rating (0-10)
                  </label>
                  <input
                    className="sakura-input"
                    type="number"
                    name="rating"
                    step="0.1"
                    min="0"
                    max="10"
                    value={form.rating}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <button type="submit" className="sakura-button">
                  {editingId ? 'Update Movie' : 'Add Movie'}
                </button>
                <button
                  type="button"
                  onClick={handleFetchPoster}
                  className="sakura-button bg-white text-pink-700 border border-pink-200 hover:bg-pink-50"
                >
                  Fetch Poster via API
                </button>
              </div>

              {posterUrl && (
                <div className="mt-3">
                  <p className="text-xs text-pink-700 mb-1">Preview poster from OMDb</p>
                  <img
                    src={posterUrl}
                    alt="Movie poster"
                    className="w-32 h-44 object-cover rounded-2xl border border-pink-200 shadow-md"
                  />
                </div>
              )}
            </form>
          </section>

          {/* Login & status */}
          <aside className="space-y-4">
            <section className={`sakura-card p-5 space-y-3 ${sakuraBorder}`}>
              <h2 className="text-lg font-bold text-pink-700">Admin Login</h2>
              <p className="text-xs text-pink-700/80">
                Required for creating, updating, or deleting movies.
              </p>
              {!isLoggedIn ? (
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-pink-700 mb-1">
                      Username
                    </label>
                    <input
                      className="sakura-input"
                      value={loginForm.username}
                      onChange={(e) =>
                        setLoginForm((prev) => ({ ...prev, username: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-pink-700 mb-1">
                      Password
                    </label>
                    <input
                      className="sakura-input"
                      type="password"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((prev) => ({ ...prev, password: e.target.value }))
                      }
                    />
                  </div>
                  <button type="submit" className="sakura-button w-full">
                    Log In
                  </button>
                </form>
              ) : (
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-pink-700">
                    Logged in as <span className="font-semibold">{loginForm.username}</span>
                  </p>
                  <button
                    onClick={() => {
                      setIsLoggedIn(false)
                      setToken('')
                    }}
                    className="text-xs text-pink-600 hover:underline self-start"
                  >
                    Log out
                  </button>
                </div>
              )}
            </section>

            <section className="sakura-card p-4 text-xs text-pink-700/90 space-y-1">
              <p className="font-semibold text-pink-700">Quick tips</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Backend runs on <code>http://localhost:3000</code></li>
                <li>Frontend runs on <code>http://localhost:5173</code></li>
                <li>Default admin credentials: admin / password123</li>
                <li>Use the pink buttons to add, edit, or delete movies.</li>
              </ul>
            </section>
          </aside>
        </div>

        {/* Error & loading */}
        {(error || loading) && (
          <div className="sakura-card p-4 text-sm flex justify-between items-center">
            <span className={error ? 'text-red-500' : 'text-pink-700'}>
              {error || 'Loading...'}
            </span>
            {loading && (
              <span className="animate-pulse text-xs text-pink-500">fetching data...</span>
            )}
          </div>
        )}

        {/* Movies list */}
        <section className="sakura-card p-6 space-y-4 border border-pink-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-pink-700">Movie Catalog</h2>
            <button
              onClick={fetchMovies}
              className="text-xs sakura-button bg-white text-pink-700 border border-pink-200 hover:bg-pink-50"
            >
              Refresh
            </button>
          </div>
          {movies.length === 0 ? (
            <p className="text-sm text-pink-700/80">No movies yet. Add your first one!</p>
          ) : (
            <ul className="grid sm:grid-cols-2 gap-4">
              {movies.map((movie) => (
                <li
                  key={movie.id}
                  className="relative rounded-3xl border border-pink-200 bg-white/80 p-4 flex flex-col gap-2"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-pink-800">
                        {movie.title}
                      </h3>
                      <p className="text-xs text-pink-700/80">
                        {movie.director} • {movie.genre}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="inline-flex items-center rounded-full bg-pink-100 px-2 py-0.5 text-xs font-medium text-pink-700">
                        {movie.release_year}
                      </span>
                      <span className="text-xs font-semibold text-pink-700">
                        ⭐ {Number(movie.rating).toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleEdit(movie)}
                      className="sakura-button text-xs px-3 py-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(movie.id)}
                      className="sakura-button text-xs px-3 py-1 bg-red-400 hover:bg-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default App
