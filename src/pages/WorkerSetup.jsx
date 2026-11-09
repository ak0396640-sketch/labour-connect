import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

const TRADES = [
  'Plumber', 'Electrician', 'Mason', 'Painter', 'Carpenter',
  'Tile fitter', 'Welder', 'HVAC technician', 'Labourer', 'Contractor',
]

export default function WorkerSetup() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    trades: [], experience_years: 0, daily_rate: '', bio: '', is_available: true, photo_url: '',
  })
  const [photoFile, setPhotoFile] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('workers').select('*').eq('profile_id', user.id).maybeSingle()
      .then(({ data }) => {
        if (data) {
          setForm({ ...data, daily_rate: data.daily_rate ?? '', bio: data.bio ?? '', photo_url: data.photo_url ?? '' })
          setStatus(data.status)
        }
      })
  }, [user])

  if (loading) return <p className="p-6">Loading...</p>
  if (!user) return <Navigate to="/auth" replace />

  const toggleTrade = (t) =>
    setForm({
      ...form,
      trades: form.trades.includes(t) ? form.trades.filter((x) => x !== t) : [...form.trades, t],
    })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.trades.length === 0) return setError('Please choose at least one trade.')
    setBusy(true)

    let photo_url = form.photo_url
    if (photoFile) {
      const path = `${user.id}/avatar`
      const { error: upErr } = await supabase.storage
        .from('worker-photos')
        .upload(path, photoFile, { upsert: true, contentType: photoFile.type })
      if (upErr) { setBusy(false); return setError(upErr.message) }
      const { data } = supabase.storage.from('worker-photos').getPublicUrl(path)
      photo_url = `${data.publicUrl}?t=${Date.now()}`
    }

    const { error: saveErr } = await supabase.from('workers').upsert({
      profile_id: user.id,
      trades: form.trades,
      experience_years: Number(form.experience_years) || 0,
      daily_rate: form.daily_rate === '' ? null : Number(form.daily_rate),
      bio: form.bio,
      is_available: form.is_available,
      photo_url,
    })
    setBusy(false)
    if (saveErr) return setError(saveErr.message)
    navigate('/')
  }

  const input = 'w-full border border-gray-300 rounded-lg px-3 py-3 text-base'

  return (
    <div className="min-h-screen bg-orange-50 p-4">
      <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white rounded-2xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-bold text-orange-600">Your worker profile</h1>
        {status && (
          <p className="text-sm text-gray-500">
            Status: <b>{status}</b> {status === 'pending' && '(waiting for approval)'}
          </p>
        )}

        <div>
          <p className="font-semibold mb-2">Your trade(s)</p>
          <div className="flex flex-wrap gap-2">
            {TRADES.map((t) => (
              <button
                type="button" key={t} onClick={() => toggleTrade(t)}
                className={`px-3 py-2 rounded-full border text-sm ${
                  form.trades.includes(t) ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="font-semibold">Years of experience</span>
          <input className={input} type="number" min="0" max="60" value={form.experience_years}
            onChange={(e) => setForm({ ...form, experience_years: e.target.value })} />
        </label>

        <label className="block">
          <span className="font-semibold">Daily rate (PKR)</span>
          <input className={input} type="number" min="0" placeholder="e.g. 2500" value={form.daily_rate}
            onChange={(e) => setForm({ ...form, daily_rate: e.target.value })} />
        </label>

        <label className="block">
          <span className="font-semibold">About you</span>
          <textarea className={input} rows="3" placeholder="What work do you do best?" value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </label>

        <label className="block">
          <span className="font-semibold">Your photo</span>
          {form.photo_url && <img src={form.photo_url} alt="" className="w-20 h-20 rounded-full object-cover my-2" />}
          <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])} className="block mt-1" />
        </label>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.is_available}
            onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
          <span>I am available for work</span>
        </label>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button disabled={busy} className="w-full bg-orange-500 text-white font-semibold py-3 rounded-lg disabled:opacity-60">
          {busy ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}