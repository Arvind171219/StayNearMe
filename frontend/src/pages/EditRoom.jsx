import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { HiArrowLeft, HiPhotograph } from 'react-icons/hi'
import API from '../api/axios'
import toast from 'react-hot-toast'
import LocationPicker from '../components/LocationPicker'

const FACILITIES_OPTIONS = ['WiFi', 'AC', 'Study Table', 'Laundry', 'Parking', 'Meals', 'Geyser', 'Attached Bathroom']

export default function EditRoom() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [images, setImages] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', price: '', locationName: '',
    latitude: '', longitude: '', roomType: 'STUDENT', contactNumber: '', facilities: [],
    availableRooms: '1',
  })

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await API.get(`/rooms/${id}`)
        const room = res.data
        setForm({
          title: room.title || '', description: room.description || '', price: room.price || '',
          locationName: room.locationName || '', latitude: room.latitude || '', longitude: room.longitude || '',
          roomType: room.roomType || 'STUDENT', contactNumber: room.contactNumber || '', facilities: room.facilities || [],
          availableRooms: room.availableRooms ?? '1',
        })
      } catch (err) {
        toast.error('Failed to load room')
        navigate('/owner/dashboard')
      } finally { setFetching(false) }
    }
    fetchRoom()
  }, [id, navigate])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const toggleFacility = (facility) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility) ? prev.facilities.filter((f) => f !== facility) : [...prev.facilities, facility],
    }))
  }

  const handleLocationChange = (lat, lng) => {
    setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', form.title)
      formData.append('description', form.description)
      formData.append('price', form.price)
      formData.append('locationName', form.locationName)
      if (form.latitude) formData.append('latitude', form.latitude)
      if (form.longitude) formData.append('longitude', form.longitude)
      formData.append('roomType', form.roomType)
      formData.append('contactNumber', form.contactNumber)
      formData.append('availableRooms', form.availableRooms || '1')
      form.facilities.forEach((f) => formData.append('facilities', f))
      if (images.length > 0) images.forEach((img) => formData.append('images', img))

      await API.put(`/rooms/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Property updated!')
      navigate('/owner/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally { setLoading(false) }
  }

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="h-8 shimmer rounded w-1/4" />
        <div className="h-[600px] shimmer rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm mb-6">
        <HiArrowLeft className="mr-1" size={16} /> Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-5">
          <h1 className="text-xl font-bold text-white">Edit Property</h1>
          <p className="text-gray-400 text-sm mt-1">Update your property details</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Property Title *</label>
            <input type="text" name="title" required value={form.title} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
            <textarea name="description" rows={4} value={form.description} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Rent (&#8377;/month) *</label>
              <input type="number" name="price" required min="0" value={form.price} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Property Type *</label>
              <select name="roomType" value={form.roomType} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none">
                <option value="STUDENT">Student Room</option>
                <option value="PG">PG / Hostel</option>
                <option value="HOTEL">Hotel</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Available Rooms *</label>
              <input type="number" name="availableRooms" required min="0" value={form.availableRooms} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Location Name *</label>
            <input type="text" name="locationName" required value={form.locationName} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>

          {/* Interactive Map Picker */}
          <LocationPicker
            latitude={form.latitude || null}
            longitude={form.longitude || null}
            onChange={handleLocationChange}
          />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Number *</label>
            <input type="tel" name="contactNumber" required value={form.contactNumber} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {FACILITIES_OPTIONS.map((f) => (
                <button key={f} type="button" onClick={() => toggleFacility(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                    form.facilities.includes(f) ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'
                  }`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Replace Images (optional)</label>
            <label className="flex flex-col items-center justify-center w-full h-28 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary-300 transition-all">
              <HiPhotograph className="text-gray-400 mb-1" size={24} />
              <span className="text-sm text-gray-500">{images.length > 0 ? `${images.length} new file(s) selected` : 'Click to upload new images'}</span>
              <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="hidden" />
            </label>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-all disabled:opacity-50 shadow-sm">
              {loading ? 'Updating...' : 'Update Property'}
            </button>
            <button type="button" onClick={() => navigate('/owner/dashboard')}
              className="px-6 py-3 rounded-xl font-semibold text-sm border-2 border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
