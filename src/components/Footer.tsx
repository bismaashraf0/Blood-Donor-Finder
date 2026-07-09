import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Droplet } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="app-footer" className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 py-16 transition-colors duration-200 border-t border-slate-100 dark:border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Logo & Description */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-3 text-slate-900 dark:text-white group">
              <div className="relative">
                <div className="absolute inset-0 bg-red-500/15 dark:bg-red-500/25 blur-sm rounded-lg group-hover:scale-110 transition-transform duration-300"></div>
                <div className="relative w-9 h-9 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-lg flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-300">
                  <Droplet className="w-5 h-5 text-red-600 dark:text-red-500 fill-red-600 dark:fill-red-500" />
                </div>
              </div>
              <span className="text-xl font-extrabold tracking-tight font-display">
                Blood<span className="bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent font-extrabold">Sync</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              Connecting life savers with those in need. Simple, fast, and entirely community-driven. Every drop counts. ❤️
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-red-500 transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-red-500 transition-colors" aria-label="Twitter">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-red-500 transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-red-500 transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Home</Link>
              </li>
              <li>
                <Link to="/find-blood" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Find Blood</Link>
              </li>
              <li>
                <Link to="/become-donor" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Become a Donor</Link>
              </li>
              <li>
                <Link to="/emergency" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Emergency Requests</Link>
              </li>
            </ul>
          </div>

          {/* Support & FAQ */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Support & FAQ</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/about" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Contact Us</Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">Eligibility FAQ</Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Contact Info</h3>
            <ul className="space-y-3.5">
              <li className="flex items-start space-x-3 text-sm">
                <MapPin className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <span>Jinnah Road, Quetta, Balochistan, Pakistan</span>
              </li>
              <li className="flex items-center space-x-3 text-sm">
                <Phone className="w-5 h-5 text-red-500 flex-shrink-0" />
                <span>+92 (333) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3 text-sm">
                <Mail className="w-5 h-5 text-red-500 flex-shrink-0" />
                <span>support@bloodsync.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-900 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} BloodSync. All rights reserved. Made to save lives.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
