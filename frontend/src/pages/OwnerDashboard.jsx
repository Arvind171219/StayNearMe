import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HiPlus, HiPencil, HiTrash, HiEye, HiHome, HiClock, HiCheckCircle, HiMinus, HiCalendar, HiUser, HiPhone, HiMail } from 'react-icons/hi'
import { FaDoorOpen } from 'react-icons/fa'
import API, { getImageUrl } from '../api/axios'
import toast from 'react-hot-toast'

export default function OwnerDashboard() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)

  const fetchRooms = async () => {
    try {
      const res = await API.get('/rooms/my-listings')
      setRooms(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings/owner')
      setBookings(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setBookingsLoading(false)
    }
  }

  useEffect(() => { fetchRooms(); fetchBookings() }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return
    try {
      await API.delete(`/rooms/${id}`)
      toast.success('Listing deleted')
      setRooms(rooms.filter((r) => r.id !== id))
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  const handleAvailability = async (id, newCount) => {
    if (newCount < 0) return
    setUpdating(id)
    try {
      const res = await API.patch(`/rooms/${id}/availability`, null, { params: { count: newCount } })
      setRooms(rooms.map(r => r.id === id ? res.data : r))
      if (newCount === 0) {
        toast.success('Room marked as sold out')
      } else {
        toast.success(`Availability updated to ${newCount}`)
      }
    } catch (err) {
      toast.error('Failed to update availability')
    } finally {
      setUpdating(null)
    }
  }

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const res = await API.patch(`/bookings/${bookingId}/status`, null, { params: { status } })
      setBookings(bookings.map(b => b.id === bookingId ? res.data : b))
      toast.success(status === 'CONFIRMED' ? 'Booking confirmed!' : 'Booking rejected')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update booking')
    }
  }

  const approved = rooms.filter(r => r.status === 'APPROVED').length
  const pending = rooms.filter(r => r.status === 'PENDING').length
  const soldOut = rooms.filter(r => r.status === 'APPROVED' && (r.availableRooms ?? 0) === 0).length
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Properties</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your listed rooms and properties</p>
        </div>
        <Link
          to="/owner/add-room"
          className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-all flex items-center gap-2 shadow-sm"
        >
          <HiPlus size={18} /> List New Property
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-xl"><HiHome className="text-blue-600" size={22} /></div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{rooms.length}</p>
            <p className="text-xs text-gray-500">Total Properties</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="bg-green-50 p-3 rounded-xl"><HiCheckCircle className="text-green-600" size={22} /></div>
          <div>
            <p className="text-2xl font-bold text-green-600">{approved}</p>
            <p className="text-xs text-gray-500">Approved & Live</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="bg-yellow-50 p-3 rounded-xl"><HiClock className="text-yellow-600" size={22} /></div>
          <div>
            <p className="text-2xl font-bold text-yellow-600">{pending}</p>
            <p className="text-xs text-gray-500">Pending Approval</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-xl"><FaDoorOpen className="text-red-500" size={22} /></div>
          <div>
            <p className="text-2xl font-bold text-red-500">{soldOut}</p>
            <p className="text-xs text-gray-500">Sold Out</p>
          </div>
        </div>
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
      ) : rooms.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">🏠</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No properties listed yet</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">Start earning by listing your rooms, PG, or hotel on StayNearMe</p>
          <Link to="/owner/add-room" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-all inline-flex items-center gap-2">
            <HiPlus size={16} /> List Your First Property
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rooms.map((room) => {
            const available = room.availableRooms ?? 0
            const isSoldOut = available === 0 && room.status === 'APPROVED'
            const isUpdating = updating === room.id

            return (
              <div key={room.id} className={`bg-white rounded-2xl border p-4 sm:p-5 hover:shadow-md transition-shadow ${isSoldOut ? 'border-red-200 bg-red-50/30' : 'border-gray-100'}`}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <img
                    src={getImageUrl(room.imageUrls?.[0]) || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&h=150&fit=crop'}
                    alt={room.title}
                    className="w-full sm:w-32 h-32 sm:h-24 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{room.title}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">{room.locationName}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isSoldOut && (
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-700">
                            Sold Out
                          </span>
                        )}
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          room.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {room.status === 'APPROVED' ? 'Live' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="font-bold text-gray-900">&#8377;{room.price?.toLocaleString('en-IN')}<span className="font-normal text-gray-400">/mo</span></span>
                      <span className="text-gray-400">|</span>
                      <span className="text-gray-500">{room.roomType}</span>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center gap-2 sm:justify-center flex-shrink-0">
                    <Link to={`/rooms/${room.id}`} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="View">
                      <HiEye size={18} />
                    </Link>
                    <Link to={`/owner/edit-room/${room.id}`} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition" title="Edit">
                      <HiPencil size={18} />
                    </Link>
                    <button onClick={() => handleDelete(room.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition" title="Delete">
                      <HiTrash size={18} />
                    </button>
                  </div>
                </div>

                {/* Quick Availability Controls */}
                {room.status === 'APPROVED' && (
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaDoorOpen className={available === 0 ? 'text-red-500' : 'text-green-500'} size={16} />
                      <span className="text-sm font-medium text-gray-700">
                        {available === 0 ? 'No rooms available' : `${available} room${available !== 1 ? 's' : ''} available`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSoldOut ? (
                        <button
                          onClick={() => handleAvailability(room.id, 1)}
                          disabled={isUpdating}
                          className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-green-600 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          <HiPlus size={14} /> Mark Available
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleAvailability(room.id, available - 1)}
                            disabled={isUpdating || available <= 0}
                            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-600 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Room booked (-1)"
                          >
                            <HiMinus size={16} />
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-gray-800">
                            {isUpdating ? '...' : available}
                          </span>
                          <button
                            onClick={() => handleAvailability(room.id, available + 1)}
                            disabled={isUpdating}
                            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-600 rounded-lg transition-all disabled:opacity-30"
                            title="Room freed (+1)"
                          >
                            <HiPlus size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Booking Requests Section */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <HiCalendar size={22} className="text-primary-600" /> Booking Requests
              {pendingBookings > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{pendingBookings}</span>
              )}
            </h2>
            <p className="text-sm text-gray-500 mt-1">Manage booking requests from users</p>
          </div>
        </div>

        {bookingsLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex gap-4">
                  <div className="w-10 h-10 shimmer rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 shimmer rounded w-1/3" />
                    <div className="h-3 shimmer rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <div className="text-4xl mb-3">&#x1F4CB;</div>
            <p className="text-gray-500 text-sm">No booking requests yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => {
              const isPending = booking.status === 'PENDING'
              const statusColors = {
                PENDING: 'bg-yellow-100 text-yellow-700',
                CONFIRMED: 'bg-green-100 text-green-700',
                REJECTED: 'bg-red-100 text-red-700',
                CANCELLED: 'bg-gray-100 text-gray-500',
              }
              return (
                <div key={booking.id} className={`bg-white rounded-2xl border p-4 sm:p-5 transition-shadow hover:shadow-md ${isPending ? 'border-yellow-200' : 'border-gray-100'}`}>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <HiUser className="text-primary-600" size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{booking.userName}</p>
                        <p className="text-xs text-gray-500 truncate">{booking.userEmail}</p>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{booking.roomTitle}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <HiCalendar size={12} />
                          {new Date(booking.checkInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span>&#x2022;</span>
                        <span>{booking.durationMonths} {booking.durationMonths === 1 ? 'month' : 'months'}</span>
                        <span>&#x2022;</span>
                        <span className="font-bold text-gray-700">&#8377;{booking.roomPrice?.toLocaleString('en-IN')}/mo</span>
                      </div>
                      {booking.message && (
                        <p className="text-xs text-gray-500 mt-1.5 bg-gray-50 px-2.5 py-1 rounded-lg italic">"{booking.message}"</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isPending ? (
                        <>
                          <button
                            onClick={() => handleBookingStatus(booking.id, 'CONFIRMED')}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-green-600 transition-all flex items-center gap-1"
                          >
                            <HiCheckCircle size={14} /> Confirm
                          </button>
                          <button
                            onClick={() => handleBookingStatus(booking.id, 'REJECTED')}
                            className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-100 transition-all"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${statusColors[booking.status]}`}>
                          {booking.status}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contact info for confirmed bookings */}
                  {booking.status === 'CONFIRMED' && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="font-medium text-gray-700">Tenant contact:</span>
                      {booking.userPhone && (
                        <a href={`tel:${booking.userPhone}`} className="flex items-center gap-1 text-primary-600 hover:text-primary-700">
                          <HiPhone size={12} /> {booking.userPhone}
                        </a>
                      )}
                      <a href={`mailto:${booking.userEmail}`} className="flex items-center gap-1 text-primary-600 hover:text-primary-700">
                        <HiMail size={12} /> {booking.userEmail}
                      </a>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
