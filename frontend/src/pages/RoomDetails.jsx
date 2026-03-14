import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { HiLocationMarker, HiPhone, HiUser, HiArrowLeft, HiStar, HiCheck, HiShare, HiHeart, HiMail, HiCalendar } from 'react-icons/hi'
import { FaWifi, FaSnowflake, FaParking, FaUtensils, FaShower, FaDoorOpen, FaWhatsapp, FaDirections } from 'react-icons/fa'
import { MdTableBar, MdLocalLaundryService } from 'react-icons/md'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import API, { getImageUrl } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

// Fix Leaflet default marker icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const facilityDetails = {
  'WiFi': { icon: <FaWifi size={18} />, desc: 'High-speed WiFi available' },
  'AC': { icon: <FaSnowflake size={18} />, desc: 'Air conditioned room' },
  'Parking': { icon: <FaParking size={18} />, desc: 'Parking space available' },
  'Meals': { icon: <FaUtensils size={18} />, desc: 'Meals included' },
  'Study Table': { icon: <MdTableBar size={18} />, desc: 'Study desk provided' },
  'Laundry': { icon: <MdLocalLaundryService size={18} />, desc: 'Laundry service' },
  'Geyser': { icon: <FaShower size={18} />, desc: 'Hot water geyser' },
  'Attached Bathroom': { icon: <FaShower size={18} />, desc: 'Private attached bathroom' },
}

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=500&fit=crop',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&h=500&fit=crop',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=500&fit=crop',
]
export default function RoomDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [saved, setSaved] = useState(false)
  const [showBooking, setShowBooking] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    checkInDate: '',
    durationMonths: 1,
    message: '',
  })

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await API.get(`/rooms/${id}`)
        setRoom(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchRoom()
  }, [id])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-[450px] shimmer rounded-2xl" />
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-4">
            <div className="h-8 shimmer rounded w-3/4" />
            <div className="h-4 shimmer rounded w-1/2" />
            <div className="h-32 shimmer rounded" />
          </div>
          <div className="h-64 shimmer rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="text-center py-32">
        <div className="text-6xl mb-4">&#x1F3E0;</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Property not found</h3>
        <Link to="/" className="text-primary-600 font-medium hover:underline">Back to Home</Link>
      </div>
    )
  }

  const images = room.imageUrls?.length > 0 ? room.imageUrls.map(getImageUrl) : DEFAULT_IMAGES
  const rating = (3.5 + (room.id % 15) * 0.1).toFixed(1)
  const reviews = 20 + (room.id % 80)
  const available = room.availableRooms ?? 0

  const typeLabels = { STUDENT: 'Student Room', PG: 'PG / Hostel', HOTEL: 'Hotel' }
  const typeColors = {
    STUDENT: 'bg-emerald-100 text-emerald-700',
    PG: 'bg-violet-100 text-violet-700',
    HOTEL: 'bg-amber-100 text-amber-700',
  }

  // Clean phone number for WhatsApp (remove spaces, keep +)
  const cleanPhone = room.contactNumber?.replace(/[\s-]/g, '') || ''
  const whatsappNumber = cleanPhone.startsWith('+') ? cleanPhone.substring(1) : cleanPhone
  const whatsappMessage = encodeURIComponent(`Hi, I'm interested in your property "${room.title}" listed on StayNearMe. Is it still available?`)
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  // Google Maps directions URL
  const directionsUrl = room.latitude && room.longitude
    ? `https://www.google.com/maps/dir/?api=1&destination=${room.latitude},${room.longitude}`
    : null

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button onClick={() => navigate(-1)} className="flex items-center text-primary-600 hover:text-primary-700 font-medium">
          <HiArrowLeft className="mr-1" size={16} /> Back
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500 truncate">{room.title}</span>
      </div>

      {/* Image Gallery */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-6">
        <div className="relative h-[450px]">
          <img
            src={images[activeImage]}
            alt={room.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Top Actions */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button className="bg-white/90 backdrop-blur-sm p-2.5 rounded-full hover:bg-white transition shadow-sm">
              <HiShare size={18} className="text-gray-700" />
            </button>
            <button
              onClick={(e) => { e.preventDefault(); setSaved(!saved) }}
              className={`p-2.5 rounded-full transition shadow-sm ${saved ? 'bg-primary-600 text-white' : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white'}`}
            >
              <HiHeart size={18} />
            </button>
          </div>

          {/* Status Badge */}
          {room.status === 'PENDING' && (
            <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide">
              Pending Approval
            </div>
          )}

          {/* Image Counter */}
          <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-lg text-xs font-medium">
            {activeImage + 1} / {images.length}
          </div>
        </div>

        {images.length > 1 && (
          <div className="flex gap-1.5 p-3 overflow-x-auto bg-gray-50">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  activeImage === i ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${typeColors[room.roomType]}`}>
                    {typeLabels[room.roomType]}
                  </span>
                  <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-md">
                    <HiStar className="text-amber-400" size={14} />
                    <span className="text-sm font-bold text-gray-800">{rating}</span>
                    <span className="text-xs text-gray-500">({reviews} reviews)</span>
                  </div>
                  <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${
                    available <= 2 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                  }`}>
                    <FaDoorOpen size={12} />
                    {available} {available === 1 ? 'room' : 'rooms'} available
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">{room.title}</h1>
                <div className="flex items-center text-gray-500 text-sm">
                  <HiLocationMarker className="mr-1 text-primary-500" size={16} />
                  <span>{room.locationName}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 mt-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">About this property</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{room.description || 'A comfortable and well-maintained property located in a prime area with easy access to public transport, markets, and educational institutions.'}</p>
            </div>
          </div>
          {/* Facilities */}
          {room.facilities?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Amenities & Facilities</h3>
              <div className="grid grid-cols-2 gap-3">
                {room.facilities.map((f, i) => {
                  const detail = facilityDetails[f] || { icon: <HiCheck size={18} />, desc: f }
                  return (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-primary-50 transition-colors">
                      <div className="text-primary-600">{detail.icon}</div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{f}</p>
                        <p className="text-xs text-gray-500">{detail.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* House Rules */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">House Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['No smoking inside', 'Visitors allowed till 9 PM', 'ID proof required', 'Advance payment required'].map((rule, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <HiCheck className="text-green-500 flex-shrink-0" size={16} />
                  {rule}
                </div>
              ))}
            </div>
          </div>

          {/* Map Section */}
          {room.latitude && room.longitude && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Location</h3>
                {directionsUrl && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm"
                  >
                    <FaDirections size={16} /> Get Directions
                  </a>
                )}
              </div>
              <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: '300px' }}>
                <MapContainer
                  center={[room.latitude, room.longitude]}
                  zoom={15}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[room.latitude, room.longitude]}>
                    <Popup>
                      <div className="text-center">
                        <strong>{room.title}</strong>
                        <br />
                        <span className="text-gray-500">{room.locationName}</span>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                {room.locationName} ({room.latitude.toFixed(4)}, {room.longitude.toFixed(4)})
              </p>
            </div>
          )}
        </div>
        {/* Sidebar */}
        <div className="space-y-4">
          {/* Price Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-20">
            <div className="mb-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-gray-900">&#8377;{room.price?.toLocaleString('en-IN')}</span>
                <span className="text-sm text-gray-400">/month</span>
              </div>
              <p className="text-xs text-green-600 font-medium mt-1">No brokerage fee</p>
            </div>

            {/* Availability highlight */}
            <div className={`flex items-center gap-2 p-3 rounded-xl mb-4 ${
              available <= 2 ? 'bg-red-50 border border-red-100' : 'bg-green-50 border border-green-100'
            }`}>
              <FaDoorOpen className={available <= 2 ? 'text-red-500' : 'text-green-500'} size={18} />
              <div>
                <p className={`text-sm font-bold ${available <= 2 ? 'text-red-700' : 'text-green-700'}`}>
                  {available} {available === 1 ? 'Room' : 'Rooms'} Available
                </p>
                <p className="text-xs text-gray-500">
                  {available <= 2 ? 'Hurry! Few rooms left' : 'Rooms available for booking'}
                </p>
              </div>
            </div>

            {/* Book Now Section */}
            {user && user.userId !== room.ownerId && available > 0 && (
              <div className="mb-4">
                {!showBooking ? (
                  <button
                    onClick={() => setShowBooking(true)}
                    className="w-full bg-primary-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
                  >
                    <HiCalendar size={18} /> Book Now
                  </button>
                ) : (
                  <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 space-y-3 animate-fade-in-up">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <HiCalendar size={16} className="text-primary-600" /> Booking Request
                    </h4>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Check-in Date</label>
                      <input
                        type="date"
                        value={bookingForm.checkInDate}
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                        onChange={(e) => setBookingForm({ ...bookingForm, checkInDate: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Duration</label>
                      <select
                        value={bookingForm.durationMonths}
                        onChange={(e) => setBookingForm({ ...bookingForm, durationMonths: parseInt(e.target.value) })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                      >
                        {[1, 2, 3, 6, 12].map((m) => (
                          <option key={m} value={m}>{m} {m === 1 ? 'month' : 'months'}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Message (optional)</label>
                      <textarea
                        value={bookingForm.message}
                        onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                        placeholder="Any special requirements..."
                        rows={2}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          if (!bookingForm.checkInDate) {
                            toast.error('Please select a check-in date')
                            return
                          }
                          setBookingLoading(true)
                          try {
                            await API.post(`/bookings/${room.id}`, {
                              checkInDate: bookingForm.checkInDate,
                              durationMonths: bookingForm.durationMonths,
                              message: bookingForm.message || null,
                            })
                            toast.success('Booking request sent! The owner will respond soon.')
                            setShowBooking(false)
                            navigate('/my-bookings')
                          } catch (err) {
                            toast.error(err.response?.data?.message || 'Failed to send booking request')
                          } finally {
                            setBookingLoading(false)
                          }
                        }}
                        disabled={bookingLoading}
                        className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-700 transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                      >
                        {bookingLoading ? 'Sending...' : 'Send Request'}
                      </button>
                      <button
                        onClick={() => setShowBooking(false)}
                        className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!user && available > 0 && (
              <Link
                to="/login"
                className="w-full bg-primary-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-md flex items-center justify-center gap-2 mb-4"
              >
                <HiCalendar size={18} /> Login to Book
              </Link>
            )}

            {/* Contact Buttons */}
            <div className="space-y-2.5 mb-4">
              <a
                href={`tel:${room.contactNumber}`}
                className="w-full bg-gray-800 text-white py-3 rounded-xl font-semibold text-sm hover:bg-gray-900 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <HiPhone size={18} /> Call Owner
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-green-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-600 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <FaWhatsapp size={18} /> WhatsApp
              </a>

              {room.ownerEmail && (
                <a
                  href={`mailto:${room.ownerEmail}?subject=Inquiry about ${room.title}&body=Hi ${room.ownerName},%0A%0AI'm interested in your property "${room.title}" listed on StayNearMe. Could you share more details?%0A%0AThank you.`}
                  className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                >
                  <HiMail size={18} /> Email Owner
                </a>
              )}
            </div>

            {/* Get Directions button in sidebar */}
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-blue-50 text-blue-700 py-3 rounded-xl font-semibold text-sm hover:bg-blue-100 transition-all flex items-center justify-center gap-2 mb-4 border border-blue-200"
              >
                <FaDirections size={16} /> Get Directions
              </a>
            )}

            <div className="border-t border-gray-100 pt-4 space-y-3">
              <h4 className="text-sm font-semibold text-gray-900">Property Owner</h4>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <HiUser className="text-primary-600" size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{room.ownerName}</p>
                  <p className="text-xs text-gray-500">Verified Owner</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <HiPhone className="text-primary-500 flex-shrink-0" size={14} />
                  <span className="font-medium">{room.contactNumber}</span>
                </div>
                {room.ownerEmail && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                    <HiMail className="text-primary-500 flex-shrink-0" size={14} />
                    <span className="font-medium truncate">{room.ownerEmail}</span>
                  </div>
                )}
                {room.ownerPhone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                    <FaWhatsapp className="text-green-500 flex-shrink-0" size={14} />
                    <span className="font-medium">{room.ownerPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
