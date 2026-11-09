import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

function waNumber(phone = '') {
  const d = phone.replace(/\D/g, '')
  if (d.startsWith('92')) return d
  return d.startsWith('0') ? '92' + d.slice(1) : d
}

export default function WorkerDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [w, setW] = useState(null)
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const { data } = await supabase
      .from('workers').select('*, profiles!inner(full_name, phone, city, area)')
      .eq('profile_id', id).maybeSingle()
    setW(data)
    const { data: rev } = await supabase
      .from('reviews').select('*, profiles!customer_id(full_name)')
      .eq('worker_id', id).order('created_at', { ascending: false })
    setReviews(rev || [])
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
useEffect(() => { load() }, [id])
  async function submitReview(e) {
    e.preventDefault()
    setMsg('')
    const { error } = await supabase.from('reviews').insert({
      worker_id: id, customer_id: user.id, rating, comment,
    })
    if (error) return setMsg(error.message)
    setComment('')
    load()
  }

  if (!w) return <p className="p-6">Loading...</p>
  const p = w.profiles
  const avg = reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : null
  const canReview = user && user.id !== id

  return (
    <div className="min-h-screen bg-orange-50 pb-28">
      <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-b-3xl px-5 pt-5 pb-14">
        <div className="max-w-md mx-auto space-y-4">
          <Link to="/search" className="text-sm bg-white/20 px-3 py-1.5 rounded-full inline-block">← Back</Link>
          <div className="flex items-center gap-4">
            {w.photo_url ? (
              <img src={w.photo_url} alt="" className="w-20 h-20 rounded-full object-cover border-4 border-white/60" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-white/25 flex items-center justify-center text-2xl font-bold">
                {(p.full_name || '?')[0]}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{p.full_name} {w.is_verified && '✅'}</h1>
              <p className="text-orange-100 text-sm">📍 {p.city}{p.area ? `, ${p.area}` : ''}</p>
              <p className="text-orange-100 text-sm">⭐ {avg ?? 'New'} ({reviews.length} reviews)</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-8 space-y-4">
        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {w.trades.map((t) => (
              <span key={t} className="bg-orange-100 text-orange-700 text-sm px-3 py-1 rounded-full">{t}</span>
            ))}
          </div>
          <div className="grid grid-cols-3 text-center gap-2">
            <div><p className="font-bold text-orange-600">{w.experience_years}</p><p className="text-xs text-gray-500">Years</p></div>
            <div><p className="font-bold text-orange-600">{w.daily_rate ?? '–'}</p><p className="text-xs text-gray-500">PKR / day</p></div>
            <div><p className="font-bold">{w.is_available ? '🟢' : '⚪'}</p><p className="text-xs text-gray-500">{w.is_available ? 'Available' : 'Busy'}</p></div>
          </div>
          {w.bio && <p className="text-sm text-gray-600">{w.bio}</p>}
        </div>

        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <h2 className="font-bold text-gray-800">Reviews</h2>
          {reviews.length === 0 && <p className="text-sm text-gray-500">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="border-b last:border-0 pb-2">
              <p className="text-sm font-semibold">{r.profiles?.full_name} · {'⭐'.repeat(r.rating)}</p>
              {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
            </div>
          ))}

          {canReview && (
            <form onSubmit={submitReview} className="space-y-2 pt-2">
              <p className="font-semibold text-sm">Rate this worker</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)}
                    className={`text-2xl ${n <= rating ? '' : 'opacity-30'}`}>⭐</button>
                ))}
              </div>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows="2"
                placeholder="How was the work?" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              {msg && <p className="text-red-600 text-sm">{msg}</p>}
              <button className="bg-orange-500 text-white font-semibold px-4 py-2 rounded-lg">Submit review</button>
            </form>
          )}
          {!user && <p className="text-sm text-gray-500">Log in to leave a review.</p>}
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white border-t p-3">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-2">
          <a href={`tel:${p.phone}`} className="text-center bg-orange-500 text-white font-semibold py-3 rounded-xl">📞 Call</a>
          <a href={`https://wa.me/${waNumber(p.phone)}`} target="_blank" rel="noreferrer"
            className="text-center bg-green-500 text-white font-semibold py-3 rounded-xl">💬 WhatsApp</a>
        </div>
      </div>
    </div>
  )
}