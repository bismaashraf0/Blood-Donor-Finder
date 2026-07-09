import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError('Please fill in all contact form fields.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    // Mock form submit (since this goes to a mailbox)
    setTimeout(() => {
      setSuccess('Your contact message has been sent successfully! Our team will respond to you within 24 hours.');
      setFormData({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-16 transition-colors duration-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-4xl font-display">
            Contact Support & Coordination Team
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Have questions about clinical eligibility guidelines, API connections, or profile issues? Speak directly with our voluntary managers.
          </p>
        </div>

        {/* Contact Page Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          
          {/* Information Column */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 space-y-8 transition-colors duration-200">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-display">Get in Touch</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Reach out to our Quetta-based coordination suites for quick manual registrations or institutional integrations.</p>
            </div>

            <ul className="space-y-6 text-sm">
              <li className="flex items-start space-x-4 text-slate-600 dark:text-slate-300">
                <div className="p-3 bg-red-50/50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white font-display">Physical Location</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">BloodSync Headquarters, Jinnah Road, Quetta, Balochistan, Pakistan</p>
                </div>
              </li>

              <li className="flex items-start space-x-4 text-slate-600 dark:text-slate-300">
                <div className="p-3 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-xl flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white font-display">Support Hotline</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 hover:underline"><a href="tel:+923331234567">+92 (333) 123-4567</a></p>
                </div>
              </li>

              <li className="flex items-start space-x-4 text-slate-600 dark:text-slate-300">
                <div className="p-3 bg-green-50/50 dark:bg-green-950/30 text-green-600 dark:text-green-400 rounded-xl flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white font-display">Email Communications</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 hover:underline"><a href="mailto:support@bloodsync.org">support@bloodsync.org</a></p>
                </div>
              </li>
            </ul>
          </div>

          {/* Contact Form Column */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 lg:col-span-2 transition-colors duration-200">
            <div className="flex items-center space-x-2.5 mb-6">
              <MessageSquare className="w-6 h-6 text-red-600" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Send a Quick Message</h2>
            </div>

            <form id="contact-message-form" onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border border-red-100/60 dark:border-red-900/30 rounded-xl flex items-start space-x-3 text-red-600 dark:text-red-400 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-4 bg-green-50/50 dark:bg-green-950/20 border border-green-100/60 dark:border-green-900/30 rounded-xl flex items-start space-x-3 text-green-600 dark:text-green-400 text-sm">
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Your Full Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Your Message / Feedback</label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-colors resize-none"
                  placeholder="How can our community assist you?"
                />
              </div>

              <div className="flex justify-end">
                <button
                  id="contact-submit-btn"
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl disabled:opacity-50 transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
