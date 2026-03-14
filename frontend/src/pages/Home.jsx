import { useState, useEffect, useRef } from 'react'
import API from '../api/axios'
import RoomCard from '../components/RoomCard'
import SearchFilter from '../components/SearchFilter'
import { HiShieldCheck, HiCurrencyRupee, HiLocationMarker, HiUserGroup, HiX } from 'react-icons/hi'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1600&h=900&fit=crop',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1600&h=900&fit=crop',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1600&h=900&fit=crop',
]

function useInView(ref, threshold = 0.1) {
  const [isInView, setIsInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsInView(true) },
      { threshold }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, threshold])
  return isInView
}

export default function Home() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroIndex, setHeroIndex] = useState(0)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeType, setActiveType] = useState('')

  const whyUsRef = useRef(null)
  const listingsRef = useRef(null)
  const whyUsVisible = useInView(whyUsRef, 0.15)
  const listingsVisible = useInView(listingsRef, 0.05)

  const fetchRooms = async (filters = {}) => {
    setLoading(true)
    try {
      const params = {}
      if (filters.location) params.location = filters.location
      if (filters.roomType) params.roomType = filters.roomType
      if (filters.facility) params.facility = filters.facility
      if (filters.sortBy) params.sortBy = filters.sortBy

      const isSearching = !!(filters.location || filters.roomType || filters.facility)
      setHasSearched(isSearching)

      const res = await API.get('/rooms', { params })
      setRooms(res.data)

      // Auto-scroll to results on search
      if (isSearching && listingsRef.current) {
        setTimeout(() => {
          listingsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 100)
      }
    } catch (err) {
      console.error('Failed to fetch rooms', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChipClick = (type) => {
    setActiveType(type)
    fetchRooms({ roomType: type })
  }

  const handleClearSearch = () => {
    setHasSearched(false)
    setActiveType('')
    fetchRooms({})
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const stats = [
    { icon: <HiLocationMarker size={22} />, value: '50+', label: 'Cities' },
    { icon: <HiUserGroup size={22} />, value: '10K+', label: 'Happy Users' },
    { icon: <HiShieldCheck size={22} />, value: '100%', label: 'Verified' },
    { icon: <HiCurrencyRupee size={22} />, value: 'Best', label: 'Prices' },
  ]

  const whyUsFeatures = [
    { icon: <HiShieldCheck size={28} />, title: 'Verified Listings', desc: 'Every property is personally verified by our team for quality and safety.' },
    { icon: <HiCurrencyRupee size={28} />, title: 'Zero Brokerage', desc: 'No hidden charges or brokerage fees. Pay only the rent, nothing more.' },
    { icon: <HiLocationMarker size={28} />, title: 'Prime Locations', desc: 'Properties near colleges, hospitals, markets, and transport hubs.' },
    { icon: <HiUserGroup size={28} />, title: '24/7 Support', desc: 'Our support team is always ready to help you with any queries.' },
  ]

  const roomTypeChips = [
    { label: 'Student Rooms', type: 'STUDENT', emoji: '\uD83C\uDF93' },
    { label: 'PG / Hostels', type: 'PG', emoji: '\uD83C\uDFE0' },
    { label: 'Budget Hotels', type: 'HOTEL', emoji: '\uD83C\uDFE8' },
  ]

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-8">
      {/* Hero Section — compact on mobile */}
      <div className="relative h-[380px] sm:h-[440px] lg:h-[520px] overflow-hidden">
        {HERO_IMAGES.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
              i === heroIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            }`}
          />
        ))}
        <div className="absolute inset-0 hero-gradient" />

        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4">
          <span className="animate-slide-down inline-block bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-4 py-1.5 rounded-full mb-4 sm:mb-6 border border-white/20">
            Trusted by 10,000+ users across India
          </span>
          <h1 className="animate-fade-in-up text-3xl sm:text-4xl lg:text-6xl font-extrabold text-white mb-3 sm:mb-4 leading-tight">
            Find Your Perfect
            <br />
            <span className="text-primary-400">Stay Near You</span>
          </h1>
          <p className="animate-fade-in-up text-gray-300 text-sm sm:text-base lg:text-lg max-w-2xl mb-6 sm:mb-10 px-2" style={{ animationDelay: '0.2s' }}>
            Discover affordable student rooms, PGs, and budget hotels in your city.
            Book instantly with verified listings and zero brokerage.
          </p>

          {/* Stats — hidden on very small screens */}
          <div className="hidden sm:flex gap-8 sm:gap-12">
            {stats.map((stat, i) => (
              <div key={i} className="text-center animate-count-up" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                <div className="text-primary-400 mb-1 flex justify-center animate-float" style={{ animationDelay: `${i * 0.5}s` }}>{stat.icon}</div>
                <p className="text-white text-xl font-bold">{stat.value}</p>
                <p className="text-gray-400 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-5xl mx-auto px-4 -mt-8 relative z-20">
        <div className="animate-scale-in">
          <SearchFilter onSearch={fetchRooms} />
        </div>
      </div>

      {/* Room Type Chips */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-6 mb-6 sm:mb-8">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <span className="text-xs sm:text-sm font-semibold text-gray-700 flex-shrink-0">Popular:</span>
          {roomTypeChips.map((item, i) => (
            <button
              key={item.type}
              onClick={() => handleChipClick(item.type)}
              className={`animate-fade-in-up flex-shrink-0 flex items-center gap-1.5 border px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 ${
                activeType === item.type
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600'
              }`}
              style={{ animationDelay: `${0.1 + i * 0.1}s` }}
            >
              <span>{item.emoji}</span> {item.label}
            </button>
          ))}
          {hasSearched ? (
            <button
              onClick={handleClearSearch}
              className="animate-fade-in-up flex-shrink-0 flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium text-red-600 transition-all hover:-translate-y-0.5"
            >
              <HiX size={14} /> Clear
            </button>
          ) : (
            <button
              onClick={() => { setActiveType(''); fetchRooms({}) }}
              className="animate-fade-in-up flex-shrink-0 bg-gray-100 hover:bg-gray-200 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium text-gray-500 transition-all hover:-translate-y-0.5"
              style={{ animationDelay: '0.4s' }}
            >
              View All
            </button>
          )}
        </div>
      </div>

      {/* Why Choose Us Section — HIDDEN when searching */}
      {!hasSearched && (
        <div ref={whyUsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
          <div className={`transition-all duration-700 ${whyUsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Why Choose StayNearMe?</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">We make finding your perfect stay simple and hassle-free</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {whyUsFeatures.map((feature, i) => (
                <div
                  key={i}
                  className={`bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group ${
                    whyUsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  }`}
                  style={{ transitionDelay: whyUsVisible ? `${i * 150}ms` : '0ms' }}
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600 mb-3 sm:mb-4 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">{feature.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Room Listings */}
      <div ref={listingsRef} className="listings-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className={`flex items-center justify-between mb-4 sm:mb-6 transition-all duration-500 ${listingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {hasSearched ? 'Search Results' : 'Available Properties'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {rooms.length} {rooms.length === 1 ? 'property' : 'properties'} found
              {hasSearched && (
                <button onClick={handleClearSearch} className="ml-2 text-primary-600 hover:text-primary-700 font-medium">
                  Show all
                </button>
              )}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                <div className="h-44 sm:h-52 shimmer" />
                <div className="p-3 sm:p-4 space-y-3">
                  <div className="h-4 shimmer rounded w-3/4" />
                  <div className="h-3 shimmer rounded w-1/2" />
                  <div className="h-6 shimmer rounded w-1/3 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-16 sm:py-24 bg-white rounded-2xl border border-gray-100 animate-scale-in">
            <div className="text-5xl sm:text-6xl mb-4">{'\uD83C\uDFE0'}</div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">No properties found</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-4 px-4">Try adjusting your search or filters to find more options.</p>
            <button
              onClick={handleClearSearch}
              className="bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-all"
            >
              View All Properties
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {rooms.map((room, i) => (
              <div key={room.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.06}s` }}>
                <RoomCard room={room} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
