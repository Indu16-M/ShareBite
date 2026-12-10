import { Link } from 'react-router-dom'
import { ArrowRight, Heart, MapPin, Zap, Shield, Users, TrendingDown, Award, Star } from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'

const STATS = [
  { label: 'Meals Shared', value: '24,500+', icon: '🍛' },
  { label: 'Active Donors', value: '1,200+', icon: '🤝' },
  { label: 'Cities Covered', value: '30+', icon: '🏙️' },
  { label: 'NGOs Partnered', value: '85+', icon: '🏢' },
]

const HOW_IT_WORKS = [
  { step: 1, title: 'Donor Lists Food', desc: 'Restaurants, hotels and individuals upload surplus food with photos, quantity and pickup time.', icon: '📸' },
  { step: 2, title: 'AI Matches Recipients', desc: 'Our AI engine finds the best-matched recipients based on location, preferences and urgency.', icon: '🤖' },
  { step: 3, title: 'Request & Approve', desc: 'Recipients request food. Donors approve within minutes.', icon: '✅' },
  { step: 4, title: 'Collect or Deliver', desc: 'Pick up directly or a volunteer delivers it to those in need.', icon: '🚚' },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Restaurant Owner, Delhi', quote: 'ShareBite has helped us donate over 200 meals every week. Zero waste, maximum impact!', rating: 5 },
  { name: 'Rahul Verma', role: 'NGO Director, Mumbai', quote: 'The AI recommendations are spot-on. We get notified about donations that fit our needs perfectly.', rating: 5 },
  { name: 'Anjali Singh', role: 'Volunteer, Bangalore', quote: 'Simple, fast and meaningful. I complete 3–4 deliveries a week in my free time.', rating: 5 },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-green-500 text-white py-20 md:py-28 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap className="w-4 h-4" /> AI-Powered Food Sharing
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Share More Food.<br />Waste Less.<br />
            <span className="text-yellow-300">Feed More Lives.</span>
          </h1>
          <p className="text-xl text-white/85 max-w-2xl mx-auto mb-10">
            ShareBite connects surplus food from donors directly to people and organisations
            that need it — powered by AI for the fastest, smartest matching.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register?role=donor" className="bg-white text-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-yellow-50 transition-all shadow-lg flex items-center justify-center gap-2">
              Donate Food <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/food" className="bg-white/20 border-2 border-white text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/30 transition-all flex items-center justify-center gap-2">
              Find Food <Heart className="w-5 h-5" />
            </Link>
          </div>
          <p className="text-white/60 text-sm mt-6">🌱 Free to use. No commissions. Community-driven.</p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.label} className="text-center p-6 rounded-xl bg-primary-light">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold text-primary">{s.value}</div>
              <div className="text-sm text-gray-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-text mb-3">How ShareBite Works</h2>
            <p className="text-gray-500 max-w-xl mx-auto">From listing surplus food to delivering it – the whole journey takes minutes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step} className="card p-6 text-center relative">
                <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center text-primary font-bold text-sm absolute -top-4 left-1/2 -translate-x-1/2 border-4 border-bg">
                  {step.step}
                </div>
                <div className="text-4xl mt-4 mb-3">{step.icon}</div>
                <h3 className="font-semibold text-text mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-text mb-3">Why Choose ShareBite</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Zap className="w-6 h-6 text-primary" />, title: 'AI-Powered Matching', desc: 'Intelligent food matching based on location, preferences, quantity and urgency – not just first-come first-served.' },
              { icon: <MapPin className="w-6 h-6 text-primary" />, title: 'Location-Based Discovery', desc: 'Find food donations within your area on an interactive map. Zero food wasted due to distance.' },
              { icon: <Shield className="w-6 h-6 text-primary" />, title: 'Food Safety First', desc: 'Every donation includes preparation time, collection deadline and allergen information to keep recipients safe.' },
              { icon: <Users className="w-6 h-6 text-primary" />, title: 'Community-Driven', desc: 'Donors, recipients, NGOs and volunteers all on one platform – working together to end food wastage.' },
              { icon: <TrendingDown className="w-6 h-6 text-primary" />, title: 'Reduce Food Waste', desc: 'Track real-world impact. See how many meals your donations saved from becoming waste.' },
              { icon: <Award className="w-6 h-6 text-primary" />, title: 'NGO Verified', desc: 'Organisations are verified before accessing bulk donations – ensuring food reaches the right hands.' },
            ].map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-text mb-1">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 bg-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-text mb-3">What Our Community Says</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm italic mb-4">"{t.quote}"</p>
                <div>
                  <p className="font-semibold text-text text-sm">{t.name}</p>
                  <p className="text-xs text-primary">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-white/80 mb-8">Join thousands of donors, recipients and volunteers already making an impact.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-yellow-50 transition-all">
              Get Started Free
            </Link>
            <Link to="/about" className="border-2 border-white text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-all">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
