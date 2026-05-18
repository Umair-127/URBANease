import { useState, useEffect, useCallback } from 'react'
import { Plus, Edit2, Trash2, X, MapPin, ImageIcon } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Modal from '../ui/Modal'
import { SkeletonCard } from '../ui/Skeleton'
import { getAdminServices, createServiceAdmin, updateServiceAdmin, deleteServiceAdmin } from '../../api/adminApi'
import { toast } from 'react-hot-toast'

const categories = ['Plumbing','Electrical','Cleaning','AC Repair','Painting','Pest Control','Carpentry','Landscaping','Home Repairs','Security','Other']

const emptyForm = { title: '', description: '', category: 'Plumbing', price: '', location: '', available: true, image: null }

export default function AdminServicesTab() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getAdminServices()
      setServices(Array.isArray(result) ? result : result.data || [])
    } catch { toast.error('Failed to load services') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true) }

  const openEdit = (svc) => {
    setEditingId(svc._id)
    setForm({ title: svc.title, description: svc.description, category: svc.category, price: svc.price, location: svc.location || '', available: svc.available, image: null })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.price) { toast.error('Fill required fields'); return }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('description', form.description)
      fd.append('category', form.category)
      fd.append('price', form.price)
      fd.append('location', form.location)
      fd.append('available', form.available)
      if (form.image) fd.append('image', form.image)

      if (editingId) { await updateServiceAdmin(editingId, fd); toast.success('Service updated') }
      else { await createServiceAdmin(fd); toast.success('Service created') }
      setModalOpen(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete service "${title}"?`)) return
    try { await deleteServiceAdmin(id); toast.success('Service deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate}>Add Service</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
      ) : services.length === 0 ? (
        <div className="text-center py-16 text-slate-400">No services yet. Click "Add Service" to create one.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(svc => (
            <div key={svc._id} className="bg-surface-800 rounded-2xl border border-surface-700 overflow-hidden group hover:border-primary-700 transition-colors">
              <div className="h-36 bg-surface-700 relative overflow-hidden">
                {svc.image ? (
                  <img src={svc.image.startsWith('http') ? svc.image : `http://localhost:5000${svc.image}`} alt={svc.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-surface-500"><ImageIcon size={40} /></div>
                )}
                <div className="absolute top-2 right-2 flex gap-1.5">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${svc.available ? 'bg-emerald-900/80 text-emerald-300' : 'bg-red-900/80 text-red-300'}`}>
                    {svc.available ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{svc.title}</h3>
                    <span className="text-xs text-primary-400">{svc.category}</span>
                  </div>
                  <span className="text-lg font-bold text-white">₹{svc.price}</span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{svc.description}</p>
                {svc.location && (
                  <div className="flex items-center gap-1 text-xs text-slate-500"><MapPin size={11} /> {svc.location}</div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="secondary" size="sm" icon={<Edit2 size={13} />} onClick={() => openEdit(svc)} className="flex-1">Edit</Button>
                  <Button variant="danger" size="sm" icon={<Trash2 size={13} />} onClick={() => handleDelete(svc._id, svc.title)}>Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Service' : 'Add New Service'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Title *" placeholder="e.g. AC Deep Service" value={form.title} onChange={(e) => setForm(f => ({...f, title: e.target.value}))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300">Description *</label>
            <textarea rows={3} placeholder="Service description..." value={form.description} onChange={(e) => setForm(f => ({...f, description: e.target.value}))}
              className="w-full bg-surface-800 border border-surface-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Category *</label>
              <select value={form.category} onChange={(e) => setForm(f => ({...f, category: e.target.value}))}
                className="bg-surface-800 border border-surface-600 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-600">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Input label="Price (₹) *" type="number" placeholder="499" value={form.price} onChange={(e) => setForm(f => ({...f, price: e.target.value}))} />
          </div>
          <Input label="Location" placeholder="e.g. Mumbai, Delhi, All India" icon={<MapPin size={16} />} value={form.location} onChange={(e) => setForm(f => ({...f, location: e.target.value}))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300">Service Image</label>
            <input type="file" accept="image/*" onChange={(e) => setForm(f => ({...f, image: e.target.files[0]}))}
              className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-900/30 file:text-primary-300 hover:file:bg-primary-900/50"
            />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="svc-available" checked={form.available} onChange={(e) => setForm(f => ({...f, available: e.target.checked}))} className="rounded" />
            <label htmlFor="svc-available" className="text-sm text-slate-300">Available (visible to customers)</label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button variant="primary" type="submit" loading={saving} className="flex-1">{editingId ? 'Update Service' : 'Create Service'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
