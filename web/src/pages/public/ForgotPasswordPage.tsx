import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import api from '../../api/client'

const schema = z.object({ email: z.string().email('Invalid email address') })
type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      // Calls POST /api/v1/auth/forgot-password
      await api.post('/auth/forgot-password', { email: data.email })
      setSentEmail(data.email)
      setSent(true)
    } catch {
      // Even on error, show the success state to prevent email enumeration
      setSentEmail(data.email)
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-2xl text-primary">ShareBite</span>
          </Link>
        </div>

        <div className="card p-8">
          {sent ? (
            /* ── Sent state ── */
            <div className="text-center py-4">
              <CheckCircle className="w-14 h-14 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-bold text-text mb-2">Check Your Email</h2>
              <p className="text-gray-500 text-sm mb-2">
                We sent a password reset link to:
              </p>
              <p className="font-semibold text-text mb-6">{sentEmail}</p>
              <p className="text-gray-400 text-xs mb-6">
                The link expires in <strong>1 hour</strong>. Check your spam folder if you don't see it.
                During development the reset URL is logged in the backend console.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => { setSent(false); setSentEmail('') }}
                  className="btn-outline w-full text-sm"
                >
                  Try a different email
                </button>
                <Link to="/login" className="btn-primary w-full text-center block text-sm">
                  Back to Login
                </Link>
              </div>
            </div>
          ) : (
            /* ── Form ── */
            <>
              <h1 className="text-2xl font-bold text-text mb-1">Forgot Password?</h1>
              <p className="text-gray-500 text-sm mb-6">
                Enter your registered email and we'll send you a secure reset link.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      {...register('email')}
                      type="email"
                      placeholder="you@example.com"
                      className="input-field pl-10"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {loading ? <LoadingSpinner size="sm" /> : 'Send Reset Link'}
                </button>
              </form>

              <div className="text-center mt-5">
                <Link
                  to="/login"
                  className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" /> Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
