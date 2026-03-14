import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiArrowLeft, HiPhotograph } from 'react-icons/hi'
import API from '../api/axios'
import toast from 'react-hot-toast'
import LocationPicker from '../components/LocationPicker'

const FACILITIES_OPTIONS = ['WiFi', 'AC', 'Study Table', 'Laundry', 'Parking', 'Meals', 'Geyser', 'Attached Bathroom']

export default function AddRoom() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', price: '', locationName: '',
    latitude: '', longitude: '', roomType: 'STUDENT', contactNumber: '', facilities: [],
    availableRooms: '1',
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const toggleFacility = (facility) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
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
      images.forEach((img) => formData.append('images', img))

      await API.post('/rooms', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Property listed! Awaiting admin approval.')
      navigate('/owner/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm mb-6">
        <HiArrowLeft className="mr-1" size={16} /> Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-5">
          <h1 className="text-xl font-bold text-white">List New Property</h1>
          <p className="text-primary-100 text-sm mt-1">Fill in the details to list your room on StayNearMe</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Property Title *</label>
            <input type="text" name="title" required value={form.title} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              placeholder="e.g. Spacious AC Room near Bus Stand" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
            <textarea name="description" rows={4} value={form.description} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
              placeholder="Describe the room, surroundings, and any rules..." />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Rent (&#8377;/month) *</label>
              <input type="number" name="price" required min="0" value={form.price} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="5000" />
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
              <input type="number" name="availableRooms" required min="1" value={form.availableRooms} onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="1" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Location Name *</label>
            <input type="text" name="locationName" required value={form.locationName} onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              placeholder="e.g. Main Road, Bettiah" />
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
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              placeholder="e.g. +91 98765 43210" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {FACILITIES_OPTIONS.map((f) => (
                <button key={f} type="button" onClick={() => toggleFacility(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                    form.facilities.includes(f)
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'
                  }`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Property Images</label>
            <label className="flex flex-col items-center justify-center w-full h-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary-300 hover:bg-primary-50/30 transition-all">
              <HiPhotograph className="text-gray-400 mb-2" size={28} />
              <span className="text-sm text-gray-500">Click to upload images</span>
              <span className="text-xs text-gray-400 mt-0.5">{images.length > 0 ? `${images.length} file(s) selected` : 'JPG, PNG up to 5MB each'}</span>
              <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="hidden" />
            </label>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-all disabled:opacity-50 shadow-sm">
            {loading ? 'Creating Listing...' : 'List Property'}
          </button>
        </form>
      </div>
    </div>
  )
}
