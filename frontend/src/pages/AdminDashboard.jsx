import { useState, useEffect } from 'react'
import { HiCheck, HiTrash, HiUsers, HiHome, HiClock, HiShieldCheck, HiEye } from 'react-icons/hi'
import { Link } from 'react-router-dom'
import API, { getImageUrl } from '../api/axios'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [tab, setTab] = useState('rooms')
  const [rooms, setRooms] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [roomsRes, usersRes] = await Promise.all([
        API.get('/admin/rooms'),
        API.get('/admin/users'),
      ])
      setRooms(roomsRes.data)
      setUsers(usersRes.data)
    } catch (err) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id) => {
    try {
      await API.put(`/admin/rooms/${id}/approve`)
      toast.success('Property approved & live!')
      setRooms(rooms.map((r) => (r.id === id ? { ...r, status: 'APPROVED' } : r)))
    } catch (err) {
      toast.error('Failed to approve')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property permanently?')) return
    try {
      await API.delete(`/admin/rooms/${id}`)
      toast.success('Property deleted')
      setRooms(rooms.filter((r) => r.id !== id))
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  const pendingCount = rooms.filter((r) => r.status === 'PENDING').length
  const approvedCount = rooms.filter((r) => r.status === 'APPROVED').length
  const ownerCount = users.filter((u) => u.role === 'OWNER').length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 shimmer rounded-2xl" />)}
        </div>
        <div className="h-96 shimmer rounded-2xl" />
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <HiShieldCheck className="text-primary-600" size={24} />
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
        <p className="text-sm text-gray-500">Manage properties, users, and approvals</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-blue-50 p-2.5 rounded-xl"><HiUsers className="text-blue-600" size={20} /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{users.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Users</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-green-50 p-2.5 rounded-xl"><HiHome className="text-green-600" size={20} /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{rooms.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Properties</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-yellow-50 p-2.5 rounded-xl"><HiClock className="text-yellow-600" size={20} /></div>
          </div>
          <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">Pending Approval</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-purple-50 p-2.5 rounded-xl"><HiUsers className="text-purple-600" size={20} /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{ownerCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">Property Owners</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 w-fit">
        <button onClick={() => setTab('rooms')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'rooms' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Properties ({rooms.length})
        </button>
        <button onClick={() => setTab('users')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'users' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Users ({users.length})
        </button>
      </div>

      {/* Rooms Tab */}
      {tab === 'rooms' && (
        <div className="space-y-3">
          {rooms.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <p className="text-gray-400">No properties to manage</p>
            </div>
          ) : rooms.map((room) => (
            <div key={room.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:shadow-sm transition-shadow">
              <img
                src={getImageUrl(room.imageUrls?.[0]) || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=120&h=90&fit=crop'}
                alt="" className="w-full sm:w-24 h-28 sm:h-18 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 text-sm truncate">{room.title}</h3>
                  <span className={`flex-shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                    room.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>{room.status}</span>
                </div>
                <p className="text-xs text-gray-500">{room.locationName} &middot; {room.roomType} &middot; by {room.ownerName}</p>
                <p className="text-sm font-bold text-gray-900 mt-1">&#8377;{room.price?.toLocaleString('en-IN')}<span className="font-normal text-gray-400">/mo</span></p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Link to={`/rooms/${room.id}`} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="View">
                  <HiEye size={18} />
                </Link>
                {room.status === 'PENDING' && (
                  <button onClick={() => handleApprove(room.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition flex items-center gap-1 text-xs font-semibold" title="Approve">
                    <HiCheck size={18} />
                  </button>
                )}
                <button onClick={() => handleDelete(room.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition" title="Delete">
                  <HiTrash size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-4">User</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-4">Email</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-4">Role</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                          user.role === 'ADMIN' ? 'bg-red-500' : user.role === 'OWNER' ? 'bg-blue-500' : 'bg-gray-400'
                        }`}>
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                        user.role === 'ADMIN' ? 'bg-red-100 text-red-700' :
                        user.role === 'OWNER' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
