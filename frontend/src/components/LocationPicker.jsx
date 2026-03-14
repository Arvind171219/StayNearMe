import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { HiLocationMarker } from 'react-icons/hi'

// Fix Leaflet marker icons for bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const DEFAULT_CENTER = [26.8022, 84.5033] // Bettiah

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function FlyToLocation({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.flyTo(center, 16, { duration: 1.5 })
    }
  }, [center, map])
  return null
}

export default function LocationPicker({ latitude, longitude, onChange }) {
  const [position, setPosition] = useState(
    latitude && longitude ? [latitude, longitude] : null
  )
  const [locating, setLocating] = useState(false)
  const [flyTarget, setFlyTarget] = useState(null)

  const initialCenter = latitude && longitude ? [latitude, longitude] : DEFAULT_CENTER
  const initialZoom = latitude && longitude ? 16 : 14

  const handleLocationSelect = (lat, lng) => {
    const roundedLat = parseFloat(lat.toFixed(6))
    const roundedLng = parseFloat(lng.toFixed(6))
    setPosition([roundedLat, roundedLng])
    onChange(roundedLat, roundedLng)
  }

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6))
        const lng = parseFloat(pos.coords.longitude.toFixed(6))
        setPosition([lat, lng])
        setFlyTarget([lat, lng])
        onChange(lat, lng)
        setLocating(false)
      },
      () => {
        alert('Unable to get your location. Please allow location access or pick manually on the map.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-gray-700">
          Pin Location on Map
        </label>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50"
        >
          <HiLocationMarker size={14} />
          {locating ? 'Detecting...' : 'Use My Location'}
        </button>
      </div>

      <div className="rounded-xl overflow-hidden border-2 border-gray-200 focus-within:border-primary-400 transition-colors" style={{ height: '250px' }}>
        <MapContainer
          center={initialCenter}
          zoom={initialZoom}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onLocationSelect={handleLocationSelect} />
          {flyTarget && <FlyToLocation center={flyTarget} />}
          {position && <Marker position={position} />}
        </MapContainer>
      </div>

      <div className="flex items-center gap-3 text-xs">
        {position ? (
          <span className="text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
            <span className="font-semibold text-gray-700">Coordinates:</span>{' '}
            {position[0]}, {position[1]}
          </span>
        ) : (
          <span className="text-gray-400 italic">Click on the map to set your property location</span>
        )}
      </div>
    </div>
  )
}
