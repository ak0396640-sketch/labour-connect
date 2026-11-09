import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

export default function Admin() {
  const { user, loading } = useAuth()
  const [role, setRole] = useState(null)
  const [workers, setWorkers] = useState([])
  const [tab, setTab] = useState('pending')

  async function load() {
    const { data } = await supabase
      .from('workers').select('*, profiles!inner(full_name, phone, city)')
      .eq('status', tab).order('created_at', { ascending: false })
    setWorkers(data || [])
  }

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('role').eq('id', user.id).single()
      .then(({ data }) => setRole(data?.role))
  }, [user])

// eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
useEffect(() => { if (role === 'admin') load() }, [role, tab])

  if (loading || (user && !role)) return <p className="p-6">Loading...</p>
  if (!user || role !== 'admin') return <Navigate to="/" replace />

  async function update(id, fields) {
    await supabase.from('workers').update(fields).eq('profile_id', id)
    load()
  }

  return (
    <div className="min-h-screen bg-orange-50 p-4">
      <div className="max-w-md mx-auto space-y-4">
        <Link to="/" className="text-sm text-orange-600">← Back</Link>
        <h1 className="text-2xl font-bold text-orange-600">Admin: workers</h1>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected'].map((s) => (
            <button key={s} onClick={() => setTab(s)}
              className={`px-4 py-2 rounded-full text-sm capitalize border ${tab === s ? 'bg-orange-500 text-white border-orange-500' : 'bg-white border-gray-300'}`}>
              {s}
            </button>
          ))}
        </div>
        {workers.length === 0 && <p className="text-gray-500">Nothing here.</p>}
        {workers.map((w) => (
          <div key={w.profile_id} className="bg-white rounded-2xl shadow p-4 space-y-2">
            <p className="font-bold">{w.profiles.full_name} · {w.profiles.city}</p>
            <p className="text-sm text-gray-500">{w.profiles.phone} · {w.trades.join(', ')} · {w.experience_years} yrs</p>
            <div className="flex flex-wrap gap-2">
              {w.status !== 'approved' && (
                <button onClick={() => update(w.profile_id, { status: 'approved' })}
                  className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm">Approve</button>
              )}
              {w.status !== 'rejected' && (
                <button onClick={() => update(w.profile_id, { status: 'rejected' })}
                  className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm">Reject</button>
              )}
              <button onClick={() => update(w.profile_id, { is_verified: !w.is_verified })}
                className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm">
                {w.is_verified ? 'Remove ✅' : 'Mark verified ✅'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}