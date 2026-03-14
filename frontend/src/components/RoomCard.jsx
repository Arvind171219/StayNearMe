import { Link } from 'react-router-dom'
import { getImageUrl } from '../api/axios'
import { HiLocationMarker, HiStar, HiPhone } from 'react-icons/hi'
import { FaWifi, FaSnowflake, FaParking, FaUtensils } from 'react-icons/fa'
import { MdTableBar } from 'react-icons/md'

const facilityIcons = {
  'WiFi': <FaWifi size={12} />,
  'AC': <FaSnowflake size={12} />,
  'Parking': <FaParking size={12} />,
  'Meals': <FaUtensils size={12} />,
  'Study Table': <MdTableBar size={12} />,
}

const ROOM_IMAGES = {
  HOTEL: [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400&h=300&fit=crop',
  ],
  PG: [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=300&fit=crop',
  ],
  STUDENT: [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=400&h=300&fit=crop',
  ],
}

function getDefaultImage(roomType, id) {
  const images = ROOM_IMAGES[roomType] || ROOM_IMAGES.HOTEL
  return images[(id || 0) % images.length]
}

export default function RoomCard({ room }) {
  const imageUrl = room.imageUrls?.length > 0
    ? getImageUrl(room.imageUrls[0])
    : getDefaultImage(room.roomType, room.id)

  const typeConfig = {
    STUDENT: { label: 'Student Room', bg: 'bg-emerald-500', text: 'text-white' },
    PG: { label: 'PG', bg: 'bg-violet-500', text: 'text-white' },
    HOTEL: { label: 'Hotel', bg: 'bg-amber-500', text: 'text-white' },
  }

  const type = typeConfig[room.roomType] || typeConfig.HOTEL
  const rating = (3.5 + (room.id % 15) * 0.1).toFixed(1)
  const available = room.availableRooms ?? 0

  return (
    <Link to={`/rooms/${room.id}`} className="group block">
      <div className="room-card bg-white rounded-2xl overflow-hidden border border-gray-100">
        {/* Image */}
        <div className="relative h-44 sm:h-52 overflow-hidden">
          <img
            src={imageUrl}
            alt={room.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${type.bg} ${type.text}`}>
            {type.label}
          </span>
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <div className="bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-md flex items-center gap-1">
              <HiStar className="text-amber-400" size={14} />
              <span className="text-xs font-bold text-gray-800">{rating}</span>
            </div>
          </div>
          {/* Availability badge */}
          <div className="absolute bottom-3 right-3">
            <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
              available <= 2 ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
            }`}>
              {available} {available === 1 ? 'room' : 'rooms'} left
            </span>
          </div>
          <div className="absolute bottom-3 left-3 right-20">
            <h3 className="font-semibold text-white text-sm sm:text-base drop-shadow-lg truncate">{room.title}</h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4">
          <div className="flex items-center text-gray-500 text-xs mb-2 sm:mb-3">
            <HiLocationMarker className="mr-1 text-primary-500 flex-shrink-0" size={14} />
            <span className="truncate">{room.locationName}</span>
          </div>

          {/* Facilities */}
          {room.facilities?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3">
              {room.facilities.slice(0, 4).map((f, i) => (
                <span key={i} className="flex items-center gap-1 text-[10px] sm:text-[11px] text-gray-500 bg-gray-50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md">
                  {facilityIcons[f] || null} {f}
                </span>
              ))}
            </div>
          )}

          {/* Price + CTA */}
          <div className="flex items-end justify-between pt-2 sm:pt-3 border-t border-gray-100">
            <div>
              <span className="text-xl sm:text-2xl font-bold text-gray-900">&#8377;{room.price?.toLocaleString('en-IN')}</span>
              <span className="text-[10px] sm:text-xs text-gray-400 ml-1">/month</span>
            </div>
            <span className="text-[11px] text-primary-600 font-semibold bg-primary-50 px-2 sm:px-2.5 py-1 rounded-md group-hover:bg-primary-600 group-hover:text-white transition-all">
              View Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
