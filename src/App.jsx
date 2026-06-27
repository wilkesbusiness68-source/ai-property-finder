import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Overview from './pages/Overview'
import PropertyFinder from './pages/PropertyFinder'
import Clients from './pages/Clients'
import ClientDetail from './pages/ClientDetail'
import Reports from './pages/Reports'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-white overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col ml-60 min-w-0">
          <Topbar />
          <main className="flex-1 overflow-y-auto mt-16 bg-white">
            <Routes>
              <Route path="/"            element={<Overview />} />
              <Route path="/finder"      element={<PropertyFinder />} />
              <Route path="/clients"     element={<Clients />} />
              <Route path="/clients/:id" element={<ClientDetail />} />
              <Route path="/reports"     element={<Reports />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}
