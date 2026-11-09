import { Link } from 'react-router-dom'

const TRADES = [
  ['🔧', 'Plumber'], ['⚡', 'Electrician'], ['🧱', 'Mason'],
  ['🎨', 'Painter'], ['🪚', 'Carpenter'], ['🔲', 'Tile fitter'],
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-orange-50">
      <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white px-5 pt-8 pb-20 rounded-b-[2.5rem]">
        <div className="max-w-md mx-auto space-y-5">
          <p className="font-bold text-lg">🏗️ Labour Connect</p>
          <h1 className="text-4xl font-extrabold leading-tight">
            Find a verified plumber or electrician today.
          </h1>
          <p className="text-orange-100">
            Call or WhatsApp skilled workers near you. Check ratings first. No middleman.
          </p>
          <div className="flex gap-3">
            <Link to="/auth" className="bg-white text-orange-600 font-bold px-5 py-3 rounded-xl shadow">
              Find a worker
            </Link>
            <Link to="/auth" className="bg-white/20 font-semibold px-5 py-3 rounded-xl">
              I am a worker
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-10 space-y-6 pb-12">
        <div className="bg-white rounded-2xl shadow p-4 grid grid-cols-3 gap-3">
          {TRADES.map(([icon, name]) => (
            <Link key={name} to={`/search?trade=${name}`} className="bg-orange-50 rounded-xl py-3 text-center">
              <div className="text-2xl">{icon}</div>
              <p className="text-xs font-medium text-gray-700">{name}</p>
            </Link>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="font-bold text-xl text-gray-800">How it works</h2>
          {[
            ['1️⃣', 'Choose a trade', 'Pick plumber, electrician, mason and more.'],
            ['2️⃣', 'Compare workers', 'See photos, experience, daily rate and reviews.'],
            ['3️⃣', 'Call or WhatsApp', 'Agree on the job and price directly.'],
          ].map(([n, t, d]) => (
            <div key={t} className="bg-white rounded-2xl shadow p-4 flex gap-3">
              <span className="text-2xl">{n}</span>
              <div>
                <p className="font-semibold text-gray-800">{t}</p>
                <p className="text-sm text-gray-500">{d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-2xl p-5 text-center space-y-2">
          <p className="font-bold text-orange-800 text-lg">Are you a skilled worker?</p>
          <p className="text-sm text-orange-900">Create a free profile in 2 minutes and get found by customers.</p>
          <Link to="/auth" className="inline-block bg-orange-500 text-white font-semibold px-5 py-2.5 rounded-xl">
            Join free
          </Link>
        </div>
      </div>
    </div>
  )
}