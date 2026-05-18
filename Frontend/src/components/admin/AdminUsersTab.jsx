import { useState, useEffect, useCallback } from 'react'
import { Search, X, Shield, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '../ui/Button'
import { SkeletonCard } from '../ui/Skeleton'
import { getAllUsers, updateUserRole, deleteUser } from '../../api/adminApi'
import { toast } from 'react-hot-toast'

const roleStyles = {
  admin:    { backgroundColor: 'rgba(127, 29, 29, 0.3)', color: '#f87171' },
  provider: { backgroundColor: 'rgba(120, 53, 15, 0.3)', color: '#fbbf24' },
  customer: { backgroundColor: 'rgba(88, 28, 135, 0.3)', color: '#c084fc' },
}

export default function AdminUsersTab() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, pages: 1 })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getAllUsers({ page, limit: 15, role: roleFilter, search: search || undefined })
      setUsers(result.data)
      setMeta({ total: result.total, pages: result.pages })
    } catch (err) {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [page, roleFilter, search])

  useEffect(() => { load() }, [load])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    load()
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole)
      toast.success('Role updated')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role')
    }
  }

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Delete user "${name}"? This will also delete their bookings.`)) return
    try {
      await deleteUser(userId)
      toast.success('User deleted')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text" placeholder="Search name or email..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-800 border border-surface-600 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500 focus:outline-none"
          />
          {search && <button type="button" onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"><X size={14} /></button>}
        </form>
        <div className="flex gap-2">
          {['all', 'customer', 'provider', 'admin'].map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1) }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-colors ${roleFilter === r ? 'bg-primary-600 text-white' : 'bg-surface-800 text-slate-400 border border-surface-600 hover:text-white'}`}
            >{r}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-800 rounded-2xl border border-surface-700 overflow-hidden">
        {loading ? <div className="p-6"><SkeletonCard /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400 uppercase bg-surface-900 border-b border-surface-700">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-700">
                {users.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No users found</td></tr>
                ) : users.map(u => (
                  <tr key={u._id} className="hover:bg-surface-900/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary-900/50 flex items-center justify-center text-primary-300 font-bold text-xs">{u.name?.[0]?.toUpperCase()}</div>
                        <span className="text-white font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        style={roleStyles[u.role]}
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDelete(u._id, u.name)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-colors" title="Delete user">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700">
            <span className="text-xs text-slate-500">{meta.total} users total</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} icon={<ChevronLeft size={14} />}>Prev</Button>
              <span className="text-sm text-slate-300 flex items-center px-2">{page} / {meta.pages}</span>
              <Button variant="ghost" size="sm" disabled={page >= meta.pages} onClick={() => setPage(p => p + 1)} icon={<ChevronRight size={14} />}>Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
