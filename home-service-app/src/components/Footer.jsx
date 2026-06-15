import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa';
import AppImage from './AppImage';
import { LOGO_SRC } from '../utils/images';
import { toast } from 'react-toastify';

const Footer = () => {
  const [showContact, setShowContact] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success('Message sent successfully!');
      setForm({ name: '', email: '', subject: '', message: '' });
      setShowContact(false);
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="bg-gradient-to-br from-purple-800 via-purple-700 to-purple-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <AppImage src={LOGO_SRC} alt="On-Demand Services" className="h-8 w-auto brightness-0 invert" loading="eager" />
            <h2 className="text-lg font-bold">On-Demand Services</h2>
          </div>
          <p className="text-sm text-purple-200 leading-relaxed">
            Book trusted home services from reliable providers in your area — fast, easy, and secure.
          </p>
          <div className="flex gap-3 mt-5">
            {[FaInstagram, FaFacebookF, FaTwitter, FaYoutube].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Icon className="text-sm" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-4 text-purple-100">Navigation</h3>
          <ul className="space-y-2.5 text-sm text-purple-200">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
            <li><Link to="/bookings" className="hover:text-white transition-colors">My Bookings</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Log In / Sign Up</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-4 text-purple-100">Support</h3>
          <ul className="space-y-2.5 text-sm text-purple-200">
            <li>
              <button type="button" onClick={() => setShowContact(true)} className="hover:text-white transition-colors">
                Contact Us
              </button>
            </li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-purple-600/50 text-center py-5 text-xs text-purple-300">
        © {new Date().getFullYear()} On-Demand Services. All rights reserved.
      </div>

      {showContact && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 text-gray-900">
            <h3 className="text-lg font-bold mb-4">Contact Us</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl text-sm" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl text-sm" />
              <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl text-sm" />
              <textarea required placeholder="Message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl text-sm resize-none" />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowContact(false)} className="flex-1 py-2.5 border rounded-xl text-gray-600">Cancel</button>
                <button type="submit" disabled={sending} className="flex-1 py-2.5 bg-purple-600 text-white rounded-xl disabled:opacity-50">{sending ? 'Sending...' : 'Send'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
