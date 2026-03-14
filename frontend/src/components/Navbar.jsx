import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HiMenu, HiX, HiUser, HiLogout, HiViewGrid, HiShieldCheck, HiCalendar } from 'react-icons/hi'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileOpen(false)
    setProfileOpen(false)
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-bold text-gray-900">Stay<span className="text-primary-600">NearMe</span></span>
              <span className="text-[10px] text-gray-400 tracking-wider">.in</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className="text-gray-600 hover:text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-lg text-sm font-medium transition-all">
              Home
            </Link>

            {user?.role === 'OWNER' && (
              <>
                <Link to="/owner/dashboard" className="text-gray-600 hover:text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5">
                  <HiViewGrid size={16} /> My Properties
                </Link>
                <Link to="/owner/add-room" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-all">
                  + List Property
                </Link>
              </>
            )}

            {user && user.role !== 'ADMIN' && (
              <Link to="/my-bookings" className="text-gray-600 hover:text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5">
                <HiCalendar size={16} /> My Bookings
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link to="/admin/dashboard" className="text-gray-600 hover:text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5">
                <HiShieldCheck size={16} /> Admin Panel
              </Link>
            )}

            {!user ? (
              <div className="flex items-center gap-2 ml-2">
                <Link to="/login" className="text-gray-700 hover:text-primary-600 px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 hover:border-primary-300 transition-all">
                  Login
                </Link>
                <Link to="/register" className="bg-primary-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition-all shadow-sm">
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="relative ml-2">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full transition-all"
                >
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                    <HiUser className="text-primary-600" size={14} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">{user.name}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-fade-in-up">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-semibold uppercase">{user.role}</span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      <HiLogout size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-700 p-2 hover:bg-gray-100 rounded-lg">
            {mobileOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-4 space-y-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block text-gray-700 hover:bg-primary-50 hover:text-primary-600 px-4 py-3 rounded-lg font-medium text-sm">Home</Link>

            {!user && (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-gray-700 hover:bg-primary-50 hover:text-primary-600 px-4 py-3 rounded-lg font-medium text-sm">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block bg-primary-600 text-white text-center px-4 py-3 rounded-lg font-semibold text-sm">Sign Up</Link>
              </>
            )}

            {user?.role === 'OWNER' && (
              <>
                <Link to="/owner/dashboard" onClick={() => setMobileOpen(false)} className="block text-gray-700 hover:bg-primary-50 px-4 py-3 rounded-lg font-medium text-sm">My Properties</Link>
                <Link to="/owner/add-room" onClick={() => setMobileOpen(false)} className="block text-primary-600 hover:bg-primary-50 px-4 py-3 rounded-lg font-medium text-sm">+ List Property</Link>
              </>
            )}

            {user && user.role !== 'ADMIN' && (
              <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="block text-gray-700 hover:bg-primary-50 hover:text-primary-600 px-4 py-3 rounded-lg font-medium text-sm">My Bookings</Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="block text-gray-700 hover:bg-primary-50 px-4 py-3 rounded-lg font-medium text-sm">Admin Panel</Link>
            )}

            {user && (
              <div className="border-t border-gray-100 pt-2 mt-2">
                <div className="px-4 py-2">
                  <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
                <button onClick={handleLogout} className="block w-full text-left text-red-600 hover:bg-red-50 px-4 py-3 rounded-lg font-medium text-sm">Sign Out</button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
