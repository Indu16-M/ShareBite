import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { Link } from 'react-router-dom'

const STEPS = [
  { step: 1, icon: '📸', title: 'Create a Donation Listing', role: 'Donor', desc: 'Restaurants, hotels, homes – anyone with surplus food can register and list a donation in under 2 minutes. Add photos, quantity, preparation time and pickup location.' },
  { step: 2, icon: '🤖', title: 'AI Matches Recipients', role: 'Platform', desc: 'Our rule-based AI engine instantly scores all available recipients based on distance, food preferences, quantity needed and collection urgency. The best matches are notified first.' },
  { step: 3, icon: '📩', title: 'Recipient Requests Food', role: 'Recipient / NGO', desc: 'Matched recipients browse recommendations or search nearby food. They submit a request with quantity needed. Donors are notified immediately.' },
  { step: 4, icon: '✅', title: 'Donor Approves', role: 'Donor', desc: 'The donor reviews and approves the request with one click. The recipient receives a confirmation notification with pickup details.' },
  { step: 5, icon: '🚚', title: 'Pickup or Delivery', role: 'Volunteer / Recipient', desc: 'The recipient collects food directly, or a volunteer is assigned to pick it up and deliver it. Real-time status updates are available throughout.' },
  { step: 6, icon: '🎉', title: 'Food Reaches the Right Hands', role: 'Community', desc: 'Delivery is confirmed, the donation is marked complete, and both donor and recipient receive a summary. Impact metrics are updated on the platform.' },
]

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 bg-bg">
        <div className="bg-gradient-to-r from-primary-dark to-primary text-white py-16 px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">How ShareBite Works</h1>
          <p className="text-white/80 max-w-xl mx-auto">From listing surplus food to delivery confirmation – here's the complete journey.</p>
        </div>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <div className="relative">
            {STEPS.map((s, i) => (
              <div key={s.step} className="flex gap-6 mb-10 relative">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-md">
                    {s.step}
                  </div>
                  {i < STEPS.length - 1 && <div className="w-0.5 flex-1 bg-primary/20 mt-2" />}
                </div>
                <div className="pb-10 flex-1">
                  <div className="card p-5">
                    <div className="text-3xl mb-2">{s.icon}</div>
                    <span className="badge badge-green mb-2">{s.role}</span>
                    <h3 className="font-semibold text-text text-lg mb-2">{s.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/register" className="btn-primary text-lg px-8 py-3.5">Start Now – It's Free</Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
