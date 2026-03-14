import { Link } from 'react-router-dom'
import { HiLocationMarker, HiMail, HiPhone } from 'react-icons/hi'

export default function Footer() {
  return (
    <footer className="bg-dark-900 text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-xl font-bold text-white">Stay<span className="text-primary-500">NearMe</span></span>
            </div>
            <p className="text-sm leading-relaxed text-gray-500">
              Find the best rooms, PGs, and hotels near you. Trusted by thousands of students and travelers across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              <li><Link to="/" className="text-sm hover:text-primary-400 transition-colors">Home</Link></li>
              <li><Link to="/register" className="text-sm hover:text-primary-400 transition-colors">List Your Property</Link></li>
              <li><Link to="/login" className="text-sm hover:text-primary-400 transition-colors">Sign In</Link></li>
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Property Types</h4>
            <ul className="space-y-2.5">
              <li><span className="text-sm">Student Rooms</span></li>
              <li><span className="text-sm">PG / Hostels</span></li>
              <li><span className="text-sm">Budget Hotels</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm">
                <HiLocationMarker className="mt-0.5 text-primary-500 flex-shrink-0" />
                Bettiah, West Champaran, Bihar 845438
              </li>
              <li className="flex items-center gap-2 text-sm">
                <HiMail className="text-primary-500 flex-shrink-0" />
                support@staynearme.in
              </li>
              <li className="flex items-center gap-2 text-sm">
                <HiPhone className="text-primary-500 flex-shrink-0" />
                +91 98765 43210
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-600">&copy; 2025 StayNearMe.in. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="text-xs text-gray-600 hover:text-gray-400 cursor-pointer">Privacy Policy</span>
            <span className="text-xs text-gray-600 hover:text-gray-400 cursor-pointer">Terms of Service</span>
            <span className="text-xs text-gray-600 hover:text-gray-400 cursor-pointer">Refund Policy</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
