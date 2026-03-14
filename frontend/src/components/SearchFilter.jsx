import { useState } from 'react'
import { HiSearch, HiLocationMarker, HiAdjustments } from 'react-icons/hi'

export default function SearchFilter({ onSearch }) {
  const [filters, setFilters] = useState({
    location: '',
    roomType: '',
    sortBy: 'newest',
  })
  const [showFilters, setShowFilters] = useState(false)

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(filters)
  }

  const handleReset = () => {
    const empty = { location: '', roomType: '', sortBy: 'newest' }
    setFilters(empty)
    onSearch(empty)
  }

  const activeFilterCount = [filters.roomType, filters.sortBy !== 'newest' ? filters.sortBy : ''].filter(Boolean).length

  return (
    <div className="mb-6 sm:mb-8">
      {/* Main Search Bar */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2.5 sm:p-3">
        {/* Mobile: stacked, Desktop: row */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
          <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3">
            <HiLocationMarker className="text-primary-500 flex-shrink-0" size={20} />
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleChange}
              placeholder="Search by city, area or locality..."
              className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`relative flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all ${
                showFilters ? 'bg-primary-50 text-primary-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <HiAdjustments size={18} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none bg-primary-600 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
            >
              <HiSearch size={18} />
              <span>Search</span>
            </button>
          </div>
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-100 animate-fade-in-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Property Type</label>
                <select
                  name="roomType"
                  value={filters.roomType}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-0 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  <option value="">All Types</option>
                  <option value="STUDENT">Student Room</option>
                  <option value="PG">PG / Hostel</option>
                  <option value="HOTEL">Hotel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Sort By</label>
                <select
                  name="sortBy"
                  value={filters.sortBy}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-0 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-3">
              <button
                type="button"
                onClick={handleReset}
                className="text-sm text-gray-500 hover:text-primary-600 font-medium transition-colors"
              >
                Clear all filters
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}
