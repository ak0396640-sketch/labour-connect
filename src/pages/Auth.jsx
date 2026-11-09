import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [form, setForm] = useState({
    email: '', password: '', full_name: '', phone: '', city: '', role: 'customer',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })
      setBusy(false)
      if (error) return setError(error.message)
      return navigate('/')
    }

    // Sign up
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    })
    if (error) {
      setBusy(false)
      return setError(error.message)
    }
    if (!data.session) {
      setBusy(false)
      return setError('Check your email to confirm, then log in. (Or turn off "Confirm email" in Supabase for testing.)')
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      role: form.role,
      full_name: form.full_name,
      phone: form.phone,
      city: form.city,
    })
    setBusy(false)
    if (profileError) return setError(profileError.message)
    navigate('/')
  }

  const input = 'w-full border border-gray-300 rounded-lg px-3 py-3 text-base'

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white w-full max-w-sm rounded-2xl shadow p-6 space-y-3">
        <h1 className="text-2xl font-bold text-orange-600 text-center">Labour Connect</h1>
        <p className="text-center text-gray-500">
          {mode === 'login' ? 'Log in to your account' : 'Create your account'}
        </p>

        {mode === 'signup' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {['customer', 'worker'].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setForm({ ...form, role: r })}
                  className={`py-3 rounded-lg font-semibold border ${
                    form.role === r ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  {r === 'customer' ? 'I need a worker' : 'I am a worker'}
                </button>
              ))}
            </div>
            <input className={input} placeholder="Full name" value={form.full_name} onChange={set('full_name')} required />
            <input className={input} placeholder="Phone (e.g. 0300 1234567)" value={form.phone} onChange={set('phone')} required />
            <input className={input} placeholder="City" value={form.city} onChange={set('city')} required />
          </>
        )}

        <input className={input} type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input className={input} type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set('password')} required minLength={6} />

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button disabled={busy} className="w-full bg-orange-500 text-white font-semibold py-3 rounded-lg disabled:opacity-60">
          {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>

        <button
          type="button"
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}
          className="w-full text-sm text-orange-600"
        >
          {mode === 'login' ? "New here? Create an account" : 'Already have an account? Log in'}
        </button>
      </form>
    </div>
  )
}