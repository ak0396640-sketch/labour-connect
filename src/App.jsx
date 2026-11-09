import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import WorkerSetup from './pages/WorkerSetup'
import Search from './pages/Search'
import WorkerDetail from './pages/WorkerDetail'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/worker-setup" element={<WorkerSetup />} />
        <Route path="/search" element={<Search />} />
        <Route path="/worker/:id" element={<WorkerDetail />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}