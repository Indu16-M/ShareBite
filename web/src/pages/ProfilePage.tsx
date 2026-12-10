import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { User, Lock, Camera } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPwd, setSavingPwd] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: errsP } } = useForm({
    defaultValues: {
      full_name: user?.profile?.full_name || '',
      phone: user?.profile?.phone || '',
      city: user?.profile?.city || '',
      state: user?.profile?.state || '',
      address: user?.profile?.address || '',
    },
  })

  const { register: regPwd, handleSubmit: handlePwd, formState: { errors: errsPwd }, reset: resetPwd } = useForm<{
    current_password: string; new_password: string; confirm_password: string
  }>()

  const onSaveProfile = async (data: any) => {
    setSavingProfile(true)
    try {
      await api.put('/users/me', data)
      await refreshUser()
      toast.success('Profile updated!')
    } catch {}
    setSavingProfile(false)
  }

  const onChangePassword = async (data: any) => {
    if (data.new_password !== data.confirm_password) {
      toast.error("Passwords don't match")
      return
    }
    setSavingPwd(true)
    try {
      await api.put('/auth/change-password', {
        current_password: data.current_password,
        new_password: data.new_password,
      })
      toast.success('Password changed successfully!')
      resetPwd()
    } catch {}
    setSavingPwd(false)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarLoading(true)
    const form = new FormData()
    form.append('file', file)
    try {
      await api.post('/users/me/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      await refreshUser()
      toast.success('Avatar updated!')
    } catch {}
    setAvatarLoading(false)
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-text">My Profile</h1>

        {/* Avatar */}
        <div className="card p-6 flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 bg-primary-light rounded-full flex items-center justify-center overflow-hidden">
              {user?.profile?.avatar_url ? (
                <img src={user.profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary font-bold text-3xl">
                  {user?.profile?.full_name?.[0]?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-dark">
              {avatarLoading ? <LoadingSpinner size="sm" className="border-white" /> : <Camera className="w-3.5 h-3.5 text-white" />}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          </div>
          <div>
            <p className="font-semibold text-text text-lg">{user?.profile?.full_name || 'User'}</p>
            <p className="text-sm text-primary capitalize">{user?.role}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        {/* Profile info */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-text">Personal Information</h2>
          </div>
          <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Full Name</label>
              <input {...regProfile('full_name', { required: 'Name is required' })} className="input-field" />
              {errsP.full_name && <p className="text-red-500 text-xs mt-1">{errsP.full_name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Phone</label>
                <input {...regProfile('phone')} placeholder="+91 98765 43210" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">City</label>
                <input {...regProfile('city')} placeholder="Delhi" className="input-field" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">State</label>
              <input {...regProfile('state')} placeholder="Delhi" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Address</label>
              <textarea {...regProfile('address')} rows={2} placeholder="123 Main Street" className="input-field resize-none" />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
              {savingProfile ? <LoadingSpinner size="sm" /> : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Lock className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-text">Change Password</h2>
          </div>
          <form onSubmit={handlePwd(onChangePassword)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Current Password</label>
              <input {...regPwd('current_password', { required: 'Required' })} type="password" className="input-field" />
              {errsPwd.current_password && <p className="text-red-500 text-xs mt-1">{errsPwd.current_password.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">New Password</label>
              <input {...regPwd('new_password', { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } })} type="password" className="input-field" />
              {errsPwd.new_password && <p className="text-red-500 text-xs mt-1">{errsPwd.new_password.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Confirm New Password</label>
              <input {...regPwd('confirm_password', { required: 'Required' })} type="password" className="input-field" />
            </div>
            <button type="submit" disabled={savingPwd} className="btn-primary flex items-center gap-2">
              {savingPwd ? <LoadingSpinner size="sm" /> : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
