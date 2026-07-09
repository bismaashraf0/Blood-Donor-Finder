import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { BLOOD_GROUPS, BLOOD_COMPATIBILITY, BloodGroup } from '../utils/constants';
import { StatCard } from '../components/StatCard';
import { Users, AlertTriangle, Building, Heart, ArrowRight, ShieldCheck, Activity, Award, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    donors: 148,
    requests: 24,
    cities: 12,
    donations: 450,
  });

  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('O-');

  useEffect(() => {
    // Attempt to load dynamic count from firestore
    const fetchStats = async () => {
      try {
        const donorsSnap = await getDocs(collection(db, 'donors'));
        const requestsSnap = await getDocs(collection(db, 'emergencyRequests'));
        
        // Count cities dynamically from donors
        const cities = new Set<string>();
        donorsSnap.forEach(doc => {
          const data = doc.data();
          if (data.city) cities.add(data.city);
        });

        setStats({
          donors: donorsSnap.size || 148,
          requests: requestsSnap.size || 24,
          cities: Math.max(cities.size, 12),
          donations: 450 + (donorsSnap.size * 2), // Mock active donations + some factor
        });
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };

    fetchStats();
  }, []);

  const handleBloodGroupClick = (group: string) => {
    navigate(`/find-blood?group=${encodeURIComponent(group)}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-900 py-16 lg:py-24">
        {/* Subtle red-to-blue gradient background overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-red-500/5 via-transparent to-blue-500/5 dark:from-red-950/10 dark:to-blue-950/10" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero text */}
            <div className="lg:col-span-7 text-left space-y-6">
              <div className="inline-flex items-center space-x-2 bg-red-50/70 dark:bg-red-950/20 px-3 py-1.5 rounded-xl border border-red-100/60 dark:border-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold">
                <span>❤️ Urgent need for O- and A+ blood types this week</span>
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight font-display"
              >
                Every Drop Counts, <br />
                <span className="text-red-600 dark:text-red-500">
                  Every Donor Matters
                  <Heart className="inline-block w-10 h-10 sm:w-12 lg:w-12 text-red-600 fill-red-600 dark:text-red-500 dark:fill-red-500 ml-3 align-middle animate-pulse" />
                </span>
              </motion.h1>
              <p className="text-base text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed font-sans">
                BloodSync  Find blood donors near you and help save lives during emergencies.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Link
                  id="hero-find-blood-btn"
                  to="/find-blood"
                  className="px-8 py-3.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl text-center shadow-xs transition-all"
                >
                  Find Blood
                </Link>
                <Link
                  id="hero-become-donor-btn"
                  to="/become-donor"
                  className="px-8 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-600 dark:hover:border-red-500 text-slate-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-400 font-semibold rounded-xl text-center transition-all"
                >
                  Become a Donor
                </Link>
              </div>
            </div>

            {/* Hero Interactive Widget */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="w-full max-w-md bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-900/60 relative">
                <div className="absolute -top-3.5 -right-3.5 bg-red-600 text-white px-3 py-1 rounded-lg text-[10px] font-bold shadow-xs flex items-center space-x-1 uppercase tracking-wider">
                  <span>✨ Verified Donors</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 font-display">Quick Blood Search</h3>
                
                <div className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Select Required Blood Group</label>
                    <div className="grid grid-cols-4 gap-2">
                      {BLOOD_GROUPS.slice(0, 4).map((bg) => (
                        <button
                          key={bg}
                          onClick={() => handleBloodGroupClick(bg)}
                          className="py-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-slate-800 dark:text-slate-200 font-semibold hover:bg-red-50/50 dark:hover:bg-red-950/20 hover:border-red-200 transition-all text-sm cursor-pointer"
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {BLOOD_GROUPS.slice(4).map((bg) => (
                        <button
                          key={bg}
                          onClick={() => handleBloodGroupClick(bg)}
                          className="py-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-slate-800 dark:text-slate-200 font-semibold hover:bg-red-50/50 dark:hover:bg-red-950/20 hover:border-red-200 transition-all text-sm cursor-pointer"
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60">
                    <Link
                      to="/find-blood"
                      className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-center block font-semibold transition-all shadow-xs flex items-center justify-center space-x-2"
                    >
                      <span>Search All Registered Donors</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Registered Donors" value={stats.donors} icon={Users} colorClass="text-red-600 dark:text-red-400" />
          <StatCard label="Emergency Requests" value={stats.requests} icon={AlertTriangle} colorClass="text-orange-600 dark:text-orange-400" />
          <StatCard label="Cities Covered" value={stats.cities} icon={Building} colorClass="text-blue-700 dark:text-blue-400" />
          <StatCard label="Successful Donations" value={stats.donations} icon={Heart} colorClass="text-green-600 dark:text-green-400" />
        </div>
      </section>

      {/* Blood Groups Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display">Click to Find Blood Groups</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Select any blood type to instantly view available, fully verified local donors who stand ready to assist.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
          {BLOOD_GROUPS.map((bg) => (
            <button
              id={`blood-card-${bg}`}
              key={bg}
              onClick={() => handleBloodGroupClick(bg)}
              className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-850 hover:shadow-xs transition-all duration-200 text-center group flex flex-col items-center cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-red-50 dark:bg-red-950/25 flex items-center justify-center text-red-600 dark:text-red-400 text-2xl font-bold group-hover:scale-105 transition-transform">
                🩸
              </div>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-4">{bg}</span>
              <span className="text-xs text-blue-700 dark:text-blue-400 font-semibold mt-2 group-hover:underline flex items-center space-x-1">
                <span>View Donors</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-50 dark:bg-slate-950/40 border-t border-b border-slate-100 dark:border-slate-900 py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-red-600 dark:text-red-500 font-bold uppercase tracking-wider text-xs">Simple Process</span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display">How BloodSync Works</h2>
            <p className="text-slate-550 dark:text-slate-400 text-sm">Connecting lifesavers to patients in just four simple, intuitive steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-16 relative">
            <div className="hidden md:block absolute top-6 left-[12%] right-[12%] h-0.5 bg-slate-200 dark:bg-slate-800 -z-10" />

            {/* Step 1 */}
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30 font-bold flex items-center justify-center mx-auto shadow-xs">1</div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Register as Donor</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 px-4">Create your secure user profile and submit your blood type details.</p>
            </div>

            {/* Step 2 */}
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30 font-bold flex items-center justify-center mx-auto shadow-xs">2</div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Search by Group</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 px-4">Search instantly by city, neighborhood, and required blood type.</p>
            </div>

            {/* Step 3 */}
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30 font-bold flex items-center justify-center mx-auto shadow-xs">3</div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Contact Donor</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 px-4">Communicate directly with registered matches via cell phone or email.</p>
            </div>

            {/* Step 4 */}
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30 font-bold flex items-center justify-center mx-auto shadow-xs">4</div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Save a Life ❤️</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 px-4">Deliver lifesaving blood to the hospital suite and complete donation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Blood Compatibility Chart (Interactive) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-3xl p-8 lg:p-12 border border-slate-100 dark:border-slate-900/60 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 col-span-1">
              <span className="bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider">Compatibility Guide</span>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">Interactive Compatibility Chart</h2>
              <p className="text-slate-650 dark:text-slate-350 leading-relaxed text-sm">
                Understanding which blood groups are compatible is crucial for efficient search operations. Click any group in the selector to see who they can donate to or receive blood from.
              </p>

              <div className="flex flex-wrap gap-1.5 pt-4">
                {BLOOD_GROUPS.map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setSelectedGroup(bg)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      selectedGroup === bg
                        ? 'bg-red-600 border-red-600 text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-900'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/40 rounded-2xl p-6 border border-slate-100 dark:border-slate-900 space-y-6 col-span-1">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">🩸</span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Group {selectedGroup} Details</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Real-time medical compatibility matrix</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-900/80">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Can Give Blood To:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {BLOOD_COMPATIBILITY[selectedGroup].canGiveTo.map((g) => (
                      <span key={g} className="px-2.5 py-1 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 border border-slate-150 dark:border-slate-800 rounded-lg text-xs font-bold shadow-xs">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Can Receive From:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {BLOOD_COMPATIBILITY[selectedGroup].canReceiveFrom.map((g) => (
                      <span key={g} className="px-2.5 py-1 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 border border-slate-150 dark:border-slate-800 rounded-lg text-xs font-bold shadow-xs">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {selectedGroup === 'O-' && (
                <div className="mt-4 p-3.5 bg-red-50/50 dark:bg-red-950/10 rounded-xl text-xs text-red-700 dark:text-red-400 flex items-start space-x-2 border border-red-100/40 dark:border-red-900/30">
                  <span>ℹ️</span>
                  <span><strong>O-Negative</strong> is the universal donor type. Critical emergency ambulances and emergency rooms always keep a fresh stock.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Why Donate Blood Section */}
      <section className="bg-slate-50 dark:bg-slate-950/40 border-t border-b border-slate-100 dark:border-slate-900 py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wider text-xs">Community Support</span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display">Why Donate Blood?</h2>
            <p className="text-slate-500 dark:text-slate-450 text-sm">Your single donation can save up to three separate lives and benefits your health.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-16">
            {/* Reason 1 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-850 transition-all text-center space-y-4">
              <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl w-12 h-12 flex items-center justify-center mx-auto">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Save Lives</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Up to 3 lives can be saved with just one regular 450ml blood pack donation.</p>
            </div>

            {/* Reason 2 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-850 transition-all text-center space-y-4">
              <div className="p-3.5 bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 rounded-xl w-12 h-12 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Free Health Check</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Receive standard pulse, blood pressure, body temperature, and iron levels screening.</p>
            </div>

            {/* Reason 3 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-850 transition-all text-center space-y-4">
              <div className="p-3.5 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 rounded-xl w-12 h-12 flex items-center justify-center mx-auto">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Community Help</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Directly support neighbors, local clinics, cancer patients, and trauma suites.</p>
            </div>

            {/* Reason 4 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-850 transition-all text-center space-y-4">
              <div className="p-3.5 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-xl w-12 h-12 flex items-center justify-center mx-auto">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Become a Hero</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Nothing compares to the profound satisfaction of knowing you saved a local life.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
          <span className="text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wider text-xs">Real Impact</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display">Donor & Patient Testimonials</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Hear from grateful families and regular donors who use the BloodSync dashboard.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Testimonial 1 */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-900/60 space-y-4 relative">
            <p className="text-slate-500 dark:text-slate-300 italic text-sm leading-relaxed">
              "When our mother required O-negative blood in Jinnah Road, Quetta, the hospital stock was exhausted. Thanks to this app, we located two available donors within 15 minutes. They saved her life!"
            </p>
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">David Hernandez</p>
              <p className="text-xs text-slate-400">Patient Family Member</p>
            </div>
            <span className="absolute bottom-4 right-8 text-6xl text-slate-100 dark:text-slate-800 font-serif font-bold pointer-events-none">"</span>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-900/60 space-y-4 relative">
            <p className="text-slate-500 dark:text-slate-300 italic text-sm leading-relaxed">
              "Registering was extremely easy. I love getting emergency requests in Sariab Road, Quetta when an urgent need arises. I've donated three times through this app and couldn't be happier."
            </p>
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">Sarah Jenkins</p>
              <p className="text-xs text-slate-400">Regular A+ Donor</p>
            </div>
            <span className="absolute bottom-4 right-8 text-6xl text-slate-100 dark:text-slate-800 font-serif font-bold pointer-events-none">"</span>
          </div>

          {/* Testimonial 3 */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-900/60 space-y-4 relative">
            <p className="text-slate-500 dark:text-slate-300 italic text-sm leading-relaxed">
              "The interactive admin dashboard and protected routes make monitoring emergency blood logs easy. Managing requests has never been this streamlined and lightning fast."
            </p>
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">Dr. Arthur Pendelton</p>
              <p className="text-xs text-slate-400">Hospital Coordinator</p>
            </div>
            <span className="absolute bottom-4 right-8 text-6xl text-slate-100 dark:text-slate-800 font-serif font-bold pointer-events-none">"</span>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="bg-slate-50 dark:bg-slate-950 border-t border-b border-slate-100 dark:border-slate-900 py-20 text-center relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">Ready to make a difference?</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed text-sm">
            Register your donor status, select your blood group, and let local clinics and emergency requesters reach you when it matters.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
            <Link
              id="cta-become-donor"
              to="/become-donor"
              className="px-8 py-3.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl transition-all shadow-xs flex items-center justify-center space-x-2"
            >
              <UserPlus className="w-5 h-5" />
              <span>Become a Registered Donor</span>
            </Link>
            <Link
              id="cta-emergency"
              to="/emergency"
              className="px-8 py-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all flex items-center justify-center"
            >
              Post Emergency Request
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
