import { Link } from 'react-router-dom'
import { Heart, Mail, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-text text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">S</span>
              </div>
              <span className="font-bold text-xl">ShareBite</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Connecting food donors with those who need it most. Reducing waste, feeding lives.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary">Platform</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/food" className="hover:text-white transition-colors">Browse Food</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Donate Food</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary">Join As</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/register?role=donor" className="hover:text-white transition-colors">Food Donor</Link></li>
              <li><Link to="/register?role=recipient" className="hover:text-white transition-colors">Recipient</Link></li>
              <li><Link to="/register?role=ngo" className="hover:text-white transition-colors">NGO / Organization</Link></li>
              <li><Link to="/register?role=volunteer" className="hover:text-white transition-colors">Volunteer</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> hello@sharebite.in
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> +91 98765 43210
              </li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} ShareBite. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-red-400" /> for a hunger-free world
          </p>
        </div>
      </div>
    </footer>
  )
}
