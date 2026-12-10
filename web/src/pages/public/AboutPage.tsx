import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 bg-bg">
        <div className="bg-primary text-white py-16 px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">About ShareBite</h1>
          <p className="text-white/80 max-w-xl mx-auto text-lg">
            A technology-driven initiative to eliminate food waste and feed communities across India.
          </p>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              ShareBite exists to bridge the gap between food surplus and food scarcity. 
              Every year, millions of tonnes of edible food are wasted while millions of people go hungry. 
              We built ShareBite to change that — using technology, AI and community to redirect surplus food to those who need it most.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">Who We Serve</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { icon: '🍛', title: 'Food Donors', desc: 'Restaurants, hotels, bakeries, event venues and individuals with surplus food.' },
                { icon: '🤝', title: 'Recipients', desc: 'Families, individuals and communities who need food support.' },
                { icon: '🏢', title: 'NGOs & Organizations', desc: 'Verified non-profits managing bulk food distribution.' },
                { icon: '🚚', title: 'Volunteers', desc: 'Community members who help pick up and deliver food.' },
              ].map(item => (
                <div key={item.title} className="card p-5">
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <h3 className="font-semibold text-text mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
          <div className="text-center">
            <Link to="/register" className="btn-primary text-lg px-8 py-3.5">Join ShareBite Today</Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
