import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const schema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirm_password: z.string(),
  role: z.enum(['donor', 'recipient', 'ngo', 'volunteer']),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
})

type FormData = z.infer<typeof schema>

const ROLES = [
  { value: 'donor', label: 'Food Donor', desc: 'Share surplus food', icon: '🍛' },
  { value: 'recipient', label: 'Food Recipient', desc: 'Find food near you', icon: '🤝' },
  { value: 'ngo', label: 'NGO / Organization', desc: 'Manage food distribution', icon: '🏢' },
  { value: 'volunteer', label: 'Volunteer', desc: 'Help with pickups & delivery', icon: '🚚' },
]

const DASHBOARD_ROUTES: Record<string, string> = {
  donor: '/dashboard/donor',
  recipient: '/dashboard/recipient',
  ngo: '/dashboard/ngo',
  volunteer: '/dashboard/volunteer',
}

export default function RegisterPage() {
  const { register: authRegister } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const defaultRole = (searchParams.get('role') as FormData['role']) || 'recipient'
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await authRegister({
        email: data.email,
        password: data.password,
        role: data.role,
        full_name: data.full_name,
        phone: data.phone,
        city: data.city,
        state: data.state,
      })
      toast.success('Account created! Welcome to ShareBite 🎉')
      navigate(DASHBOARD_ROUTES[data.role] || '/')
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-2xl text-primary">ShareBite</span>
          </Link>
          <h1 className="text-2xl font-bold text-text">Create your account</h1>
          <p className="text-gray-500 mt-1">Join the food-sharing community</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate data-testid="register-form">

            {/* Role selection */}
            <div>
              <label className="block text-sm font-medium text-text mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setValue('role', r.value as FormData['role'])}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      selectedRole === r.value
                        ? 'border-primary bg-primary-light'
                        : 'border-gray-200 hover:border-primary/50'
                    }`}
                  >
                    <div className="text-xl mb-1">{r.icon}</div>
                    <div className="font-medium text-sm text-text">{r.label}</div>
                    <div className="text-xs text-gray-500">{r.desc}</div>
                  </button>
                ))}
              </div>
              {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Full Name</label>
              <input {...register('full_name')} placeholder="John Doe" className="input-field" data-testid="fullname-input" />
              {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Email address</label>
              <input {...register('email')} type="email" placeholder="you@example.com" className="input-field" data-testid="email-input" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">City</label>
                <input {...register('city')} placeholder="Delhi" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">State</label>
                <input {...register('state')} placeholder="Delhi" className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className="input-field pr-10"
                  data-testid="password-input"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Confirm Password</label>
              <input {...register('confirm_password')} type="password" placeholder="Repeat password" className="input-field" data-testid="confirm-password-input" />
              {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
              data-testid="register-button"
            >
              {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
