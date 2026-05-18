import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Lock, Save, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { toast } from 'react-hot-toast'
import api from '../api/axios'

export default function ProfileSettings() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/customer'

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPw, setChangingPw] = useState(false)

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    if (!name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      const { data } = await api.patch('/auth/profile', { name, phone })
      if (data.data) {
        updateUser(data.data)
      }
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return }
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return }
    setChangingPw(true)
    try {
      await api.patch('/auth/password', { currentPassword, newPassword })
      toast.success('Password changed!')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setChangingPw(false)
    }
  }

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-surface-900 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        <button onClick={() => navigate(dashboardPath)} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h1 className="text-3xl font-heading font-bold text-white mb-8">Profile Settings</h1>

        {/* Profile Info Card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-surface-800 rounded-3xl p-6 md:p-8 border border-surface-700 mb-8">
          <h2 className="text-lg font-heading font-bold text-white mb-6">Personal Information</h2>

          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-700">
            <div className="w-16 h-16 rounded-2xl bg-primary-900/50 flex items-center justify-center text-primary-300 font-bold text-2xl">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-white font-semibold text-lg">{user?.name}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-900/30 text-primary-400 mt-1 inline-block capitalize">{user?.role}</span>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <Input label="Full Name" icon={<User size={16} />} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Email</label>
              <div className="flex items-center gap-3 bg-surface-900 border border-surface-700 rounded-xl px-4 py-2.5 text-sm text-slate-500">
                <Mail size={16} /> {user?.email}
                <span className="ml-auto text-xs text-slate-600">Cannot be changed</span>
              </div>
            </div>
            <Input label="Phone Number" icon={<Phone size={16} />} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
            <Button type="submit" variant="primary" icon={<Save size={15} />} loading={saving}>Save Changes</Button>
          </form>
        </motion.div>

        {/* Password Change Card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-surface-800 rounded-3xl p-6 md:p-8 border border-surface-700">
          <h2 className="text-lg font-heading font-bold text-white mb-6">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input label="Current Password" type="password" icon={<Lock size={16} />} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" />
            <Input label="New Password" type="password" icon={<Lock size={16} />} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" />
            <Input label="Confirm New Password" type="password" icon={<Lock size={16} />} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter new password" />
            <Button type="submit" variant="secondary" icon={<Lock size={15} />} loading={changingPw} disabled={!currentPassword || !newPassword}>Update Password</Button>
          </form>
        </motion.div>

      </div>
    </div>
  )
}
