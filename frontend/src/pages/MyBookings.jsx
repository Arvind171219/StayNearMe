import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HiCalendar, HiLocationMarker, HiClock, HiPhone, HiX } from 'react-icons/hi'
import { FaWhatsapp } from 'react-icons/fa'
import API from '../api/axios'
import toast from 'react-hot-toast'

const statusConfig = {
  PENDING: { label: 'Pending', bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-400' },
  CONFIRMED: { label: 'Confirmed', bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-400' },
  REJECTED: { label: 'Rejected', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-400' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' },
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await API.get('/bookings/my')
        setBookings(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchBookings()
  }, [])

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      const res = await API.patch(`/bookings/${id}/cancel`)
      setBookings(bookings.map(b => b.id === id ? res.data : b))
      toast.success('Booking cancelled')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-sm text-gray-500 mt-1">Track your booking requests and their status</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 flex gap-4">
              <div className="w-24 h-20 shimmer rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 shimmer rounded w-1/3" />
                <div className="h-3 shimmer rounded w-1/4" />
                <div className="h-3 shimmer rounded w-1/5" />
              </div>
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">&#x1F4CB;</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No bookings yet</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">Browse properties and send a booking request to get started</p>
          <Link to="/" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-all">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const status = statusConfig[booking.status] || statusConfig.PENDING
            return (
              <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to={`/rooms/${booking.roomId}`} className="flex-shrink-0">
                    <img
                      src={booking.roomImage || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&h=150&fit=crop'}
                      alt={booking.roomTitle}
                      className="w-full sm:w-32 h-32 sm:h-24 rounded-xl object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={`/rooms/${booking.roomId}`} className="font-semibold text-gray-900 hover:text-primary-600 truncate block">
                          {booking.roomTitle}
                        </Link>
                        <div className="flex items-center text-sm text-gray-500 mt-0.5">
                          <HiLocationMarker className="mr-1 flex-shrink-0" size={14} />
                          <span className="truncate">{booking.roomLocation}</span>
                        </div>
                      </div>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0 ${status.bg} ${status.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                      <span className="flex items-center gap-1 text-gray-600">
                        <HiCalendar size={14} className="text-primary-500" />
                        {new Date(booking.checkInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <HiClock size={14} className="text-primary-500" />
                        {booking.durationMonths} {booking.durationMonths === 1 ? 'month' : 'months'}
                      </span>
                      <span className="font-bold text-gray-900">
                        &#8377;{booking.roomPrice?.toLocaleString('en-IN')}<span className="font-normal text-gray-400">/mo</span>
                      </span>
                    </div>

                    {booking.message && (
                      <p className="text-xs text-gray-500 mt-2 bg-gray-50 px-3 py-1.5 rounded-lg italic">"{booking.message}"</p>
                    )}

                    {/* Owner contact - shown when confirmed */}
                    {booking.status === 'CONFIRMED' && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-500">Owner:</span>
                        <span className="text-xs font-medium text-gray-700">{booking.ownerName}</span>
                        {booking.ownerPhone && (
                          <a href={`tel:${booking.ownerPhone}`} className="text-primary-600 hover:text-primary-700">
                            <HiPhone size={14} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center gap-2 sm:justify-center flex-shrink-0">
                    {booking.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium transition-all"
                      >
                        <HiX size={14} /> Cancel
                      </button>
                    )}
                    {booking.status === 'CONFIRMED' && booking.ownerPhone && (
                      <a
                        href={`https://wa.me/${booking.ownerPhone.replace(/[\s-]/g, '').replace(/^\+/, '')}?text=${encodeURIComponent(`Hi ${booking.ownerName}, my booking for "${booking.roomTitle}" is confirmed. I'd like to coordinate the check-in.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg text-xs font-medium transition-all"
                      >
                        <FaWhatsapp size={14} /> Chat
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
