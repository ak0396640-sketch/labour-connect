import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

const TRADES = [
  { name: 'Plumber', icon: '🔧' },
  { name: 'Electrician', icon: '⚡' },
  { name: 'Mason', icon: '🧱' },
  { name: 'Painter', icon: '🎨' },
  { name: 'Carpenter', icon: '🪚' },
  { name: 'Tile fitter', icon: '🔲' },
  { name: 'Welder', icon: '🔥' },
  { name: 'HVAC technician', icon: '❄️' },
  { name: 'Labourer', icon: '👷' },
]

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function Home() {
  const { user, loading } = useAuth()
  const [profile, setProfile] = useState(null)
  const [worker, setWorker] = useState(null)
  const [reviews, setReviews] = useState({ avg: 0, count: 0 })

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => setProfile(data))
    supabase.from('workers').select('*').eq('profile_id', user.id).maybeSingle()
      .then(({ data }) => setWorker(data))
    supabase.from('reviews').select('rating').eq('worker_id', user.id)
      .then(({ data }) => {
        if (data && data.length) {
          const sum = data.reduce((a, r) => a + r.rating, 0)
          setReviews({ avg: (sum / data.length).toFixed(1), count: data.length })
        }
      })
  }, [user])

  if (loading) return <p className="p-6">Loading...</p>
  if (!user) return <Navigate to="/auth" replace />

  const isWorker = profile?.role === 'worker'
  const initials = (profile?.full_name || '?')
    .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  async function toggleAvailable() {
    const next = !worker.is_available
    setWorker({ ...worker, is_available: next })
    await supabase.from('workers').update({ is_available: next }).eq('profile_id', user.id)
  }

  return (
    <div className="min-h-screen bg-orange-50 pb-10">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-b-3xl px-5 pt-6 pb-16 shadow-lg">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <span className="font-bold text-lg tracking-wide">🏗️ Labour Connect</span>
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full"
            >
              Log out
            </button>
          </div>

          <div className="flex items-center gap-4 mt-6">
            {worker?.photo_url ? (
              <img src={worker.photo_url} alt="" className="w-16 h-16 rounded-full object-cover border-4 border-white/60" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/25 border-4 border-white/60 flex items-center justify-center text-xl font-bold">
                {initials}
              </div>
            )}
            <div>
              <p className="text-orange-100 text-sm">Welcome back 👋</p>
              <h1 className="text-2xl font-bold leading-tight">{profile?.full_name ?? '...'}</h1>
              <p className="text-orange-100 text-sm capitalize">
                {profile?.role ?? ''}{profile?.city ? ` · ${profile.city}` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-10 space-y-4">
        {isWorker ? (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl shadow p-3 text-center">
                <p className="text-2xl font-bold text-orange-600">⭐ {reviews.count ? reviews.avg : '–'}</p>
                <p className="text-xs text-gray-500">Rating</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-3 text-center">
                <p className="text-2xl font-bold text-orange-600">{reviews.count}</p>
                <p className="text-xs text-gray-500">Reviews</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-3 text-center">
                <p className="text-2xl font-bold text-orange-600">{worker?.daily_rate ?? '–'}</p>
                <p className="text-xs text-gray-500">PKR / day</p>
              </div>
            </div>

            {/* Profile status */}
            {worker ? (
              <div className="bg-white rounded-2xl shadow p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-gray-800">Your profile</h2>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${STATUS_STYLE[worker.status]}`}>
                    {worker.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {worker.trades.map((t) => (
                    <span key={t} className="bg-orange-100 text-orange-700 text-sm px-3 py-1 rounded-full">{t}</span>
                  ))}
                </div>
                <p className="text-sm text-gray-500">{worker.experience_years} years experience</p>

                <button
                  onClick={toggleAvailable}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-semibold ${
                    worker.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <span>{worker.is_available ? '🟢 Available for work' : '⚪ Not available'}</span>
                  <span className="text-xs underline">Tap to change</span>
                </button>

                {worker.status === 'pending' && (
                  <p className="text-xs text-yellow-700 bg-yellow-50 rounded-lg p-2">
                    Your profile is waiting for approval. Customers can't see it yet.
                  </p>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow p-5 border-2 border-dashed border-orange-300 text-center space-y-2">
                <p className="text-3xl">📝</p>
                <h2 className="font-bold text-gray-800">Complete your worker profile</h2>
                <p className="text-sm text-gray-500">Add your trade, rate and photo so customers can find you.</p>
              </div>
            )}

            <Link
              to="/worker-setup"
              className="block text-center bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl shadow"
            >
              ✏️ {worker ? 'Edit worker profile' : 'Create worker profile'}
            </Link>
          </>
        ) : (
          <>
          {profile?.role === 'admin' && (
  <Link to="/admin" className="block text-center bg-gray-800 text-white font-semibold py-3 rounded-xl shadow">
    🛡️ Admin panel
  </Link>
)}
            {/* Search button */}
            <Link
              to="/search"
              className="block bg-white rounded-2xl shadow p-4 text-gray-500 border border-orange-100"
            >
              🔍 Search plumbers, electricians...
            </Link>

            {/* Trade grid */}
            <div className="bg-white rounded-2xl shadow p-4">
              <h2 className="font-bold text-gray-800 mb-3">Find a professional</h2>
              <div className="grid grid-cols-3 gap-3">
                {TRADES.map((t) => (
                  <Link
                    key={t.name}
                    to={`/search?trade=${encodeURIComponent(t.name)}`}
                    className="bg-orange-50 hover:bg-orange-100 rounded-xl py-3 text-center"
                  >
                    <div className="text-2xl">{t.icon}</div>
                    <p className="text-xs font-medium text-gray-700 mt-1">{t.name}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Tip */}
            <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-2xl p-4">
              <p className="font-semibold text-orange-800">💡 Tip</p>
              <p className="text-sm text-orange-900">
                Check ratings and experience before you call, and agree on the daily rate first.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}