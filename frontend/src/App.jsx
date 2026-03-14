import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RoomDetails from './pages/RoomDetails'
import OwnerDashboard from './pages/OwnerDashboard'
import AddRoom from './pages/AddRoom'
import EditRoom from './pages/EditRoom'
import AdminDashboard from './pages/AdminDashboard'
import MyBookings from './pages/MyBookings'

function App() {
  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/rooms/:id" element={<RoomDetails />} />

            <Route path="/owner/dashboard" element={
              <ProtectedRoute roles={['OWNER']}>
                <OwnerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/owner/add-room" element={
              <ProtectedRoute roles={['OWNER']}>
                <AddRoom />
              </ProtectedRoute>
            } />
            <Route path="/owner/edit-room/:id" element={
              <ProtectedRoute roles={['OWNER']}>
                <EditRoom />
              </ProtectedRoute>
            } />

            <Route path="/my-bookings" element={
              <ProtectedRoute roles={['USER', 'OWNER']}>
                <MyBookings />
              </ProtectedRoute>
            } />

            <Route path="/admin/dashboard" element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
