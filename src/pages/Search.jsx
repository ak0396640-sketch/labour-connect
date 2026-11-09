import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const TRADES = [
  'Plumber', 'Electrician', 'Mason', 'Painter', 'Carpenter',
  'Tile fitter', 'Welder', 'HVAC technician', 'Labourer', 'Contractor',
]

// Converts 0300 1234567 into 923001234567 for WhatsApp
function waNumber(phone = '') {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('92')) return digits
  if (digits.startsWith('0')) return '92' + digits.slice(1)
  return digits
}

export default function Search() {
  const [params, setParams] = useSearchParams()
  const trade = params.get('trade') || ''
  const [city, setCity] = useState('')
  const [workers, setWorkers] = useState([])
  const [ratings, setRatings] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')

      let q = supabase
        .from('workers')
        .select('*, profiles!inner(full_name, phone, city, area)')
        .eq('status', 'approved')
        .order('is_available', { ascending: false })

      if (trade) q = q.contains('trades', [trade])
      if (city.trim()) q = q.ilike('profiles.city', `%${city.trim()}%`)

      const { data, error } = await q
      if (cancelled) return
      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
      setWorkers(data)

      // Average ratings for the workers found
      if (data.length) {
        const { data: rev } = await supabase
          .from('reviews').select('worker_id, rating')
          .in('worker_id', data.map((w) => w.profile_id))
        const map = {}
        ;(rev || []).forEach((r) => {
          map[r.worker_id] = map[r.worker_id] || { sum: 0, n: 0 }
          map[r.worker_id].sum += r.rating
          map[r.worker_id].n += 1
        })
        setRatings(map)
      }
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [trade, city])

  return (
    <div className="min-h-screen bg-orange-50 pb-10">
      <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-b-3xl px-5 pt-5 pb-6 shadow-lg">
        <div className="max-w-md mx-auto space-y-3">
          <Link to="/" className="text-sm bg-white/20 px-3 py-1.5 rounded-full inline-block">← Back</Link>
          <h1 className="text-2xl font-bold">Find a professional</h1>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="🔍 Filter by city (e.g. Abbottabad)"
            className="w-full rounded-xl px-4 py-3 text-gray-800"
          />
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 mt-4 space-y-4">
        {/* Trade chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setParams({})}
            className={`shrink-0 px-4 py-2 rounded-full text-sm border ${!trade ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-300'}`}
          >
            All
          </button>
          {TRADES.map((t) => (
            <button
              key={t}
              onClick={() => setParams({ trade: t })}
              className={`shrink-0 px-4 py-2 rounded-full text-sm border ${trade === t ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-300'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading && <p className="text-gray-500">Searching...</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {!loading && !error && workers.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-500">
            <p className="text-3xl">😕</p>
            <p>No approved workers found. Try another trade or city.</p>
          </div>
        )}

        {workers.map((w) => {
          const r = ratings[w.profile_id]
          const p = w.profiles
          return (
            <div key={w.profile_id} className="bg-white rounded-2xl shadow p-4 space-y-3">
              <div className="flex gap-3">
                {w.photo_url ? (
                  <img src={w.photo_url} alt="" className="w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xl font-bold">
                    {(p.full_name || '?')[0].toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <h2 className="font-bold text-gray-800">{p.full_name}</h2>
                  <p className="text-sm text-gray-500">📍 {p.city}{p.area ? `, ${p.area}` : ''}</p>
                  <p className="text-sm text-gray-500">
                    ⭐ {r ? (r.sum / r.n).toFixed(1) : 'New'} {r && `(${r.n})`} · {w.experience_years} yrs
                  </p>
                </div>
                <span className={`self-start text-xs px-2 py-1 rounded-full ${w.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                  {w.is_available ? 'Available' : 'Busy'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {w.trades.map((t) => (
                  <span key={t} className="bg-orange-100 text-orange-700 text-xs px-3 py-1 rounded-full">{t}</span>
                ))}
              </div>

              {w.bio && <p className="text-sm text-gray-600">{w.bio}</p>}
              {w.daily_rate && <p className="font-semibold text-gray-800">PKR {w.daily_rate} / day</p>}

              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${p.phone}`} className="text-center bg-orange-500 text-white font-semibold py-2.5 rounded-xl">
                  📞 Call
                </a>
                <a
                  href={`https://wa.me/${waNumber(p.phone)}`}
                  target="_blank" rel="noreferrer"
                  className="text-center bg-green-500 text-white font-semibold py-2.5 rounded-xl"
                >
                  💬 WhatsApp
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}