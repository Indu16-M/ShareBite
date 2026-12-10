  import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})
type FormData = z.infer<typeof schema>

export default function ContactPage() {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    // Simulate send (wire to email service in production)
    await new Promise(r => setTimeout(r, 1000))
    toast.success('Message sent! We\'ll get back to you within 24 hours.')
    reset()
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 bg-bg">
        <div className="bg-primary text-white py-14 px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-white/80 max-w-lg mx-auto">
            Have a question, partnership idea, or want to report an issue? We'd love to hear from you.
          </p>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Contact info */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-text">Get in Touch</h2>
              {[
                { icon: <Mail className="w-5 h-5 text-primary" />, label: 'Email', value: 'hello@sharebite.in' },
                { icon: <Phone className="w-5 h-5 text-primary" />, label: 'Phone', value: '+91 98765 43210' },
                { icon: <MapPin className="w-5 h-5 text-primary" />, label: 'Office', value: '42 Green Lane, New Delhi 110001' },
              ].map(c => (
                <div key={c.label} className="flex gap-3 items-start">
                  <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center flex-shrink-0">
                    {c.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase">{c.label}</p>
                    <p className="text-text font-medium">{c.value}</p>
                  </div>
                </div>
              ))}

              <div className="pt-4">
                <h3 className="font-semibold text-text mb-2">Response Time</h3>
                <p className="text-sm text-gray-500">We typically respond within 24 hours on working days.</p>
              </div>
            </div>

            {/* Form */}
            <div className="md:col-span-2 card p-7">
              <h2 className="text-xl font-bold text-text mb-6">Send a Message</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text mb-1.5">Your Name</label>
                    <input {...register('name')} placeholder="John Doe" className="input-field" />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text mb-1.5">Email Address</label>
                    <input {...register('email')} type="email" placeholder="you@example.com" className="input-field" />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Subject</label>
                  <input {...register('subject')} placeholder="How can we help?" className="input-field" />
                  {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Message</label>
                  <textarea {...register('message')} rows={5} placeholder="Your message..." className="input-field resize-none" />
                  {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? <LoadingSpinner size="sm" /> : <><Send className="w-4 h-4" /> Send Message</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
