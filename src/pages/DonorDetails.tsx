import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { DonorData } from '../components/DonorCard';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { BLOOD_COMPATIBILITY, BloodGroup } from '../utils/constants';
import { ArrowLeft, Phone, Mail, MapPin, Calendar, Heart, ShieldAlert, CheckCircle, XCircle, Info } from 'lucide-react';

export const DonorDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [donor, setDonor] = useState<DonorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchDonorDetails = async () => {
      try {
        const donorRef = doc(db, 'donors', id);
        const donorSnap = await getDoc(donorRef);
        if (donorSnap.exists()) {
          setDonor({ id: donorSnap.id, ...donorSnap.data() } as DonorData);
        } else {
          setError('Donor profile not found.');
        }
      } catch (err) {
        console.error('Error fetching donor profile:', err);
        setError('Failed to load donor profile details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDonorDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 dark:text-slate-500 font-medium font-sans">Loading profile details...</p>
        </div>
      </div>
    );
  }

  if (error || !donor) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col justify-center items-center py-12 px-4 transition-colors duration-200">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 text-center space-y-4">
          <div className="w-16 h-16 bg-red-50/50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto text-3xl">
            ⚠️
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Profile Loading Error</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500">{error || 'Unable to display donor details.'}</p>
          <button
            onClick={() => navigate('/find-blood')}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
          >
            Return to Search Page
          </button>
        </div>
      </div>
    );
  }

  const compInfo = BLOOD_COMPATIBILITY[donor.bloodGroup as BloodGroup];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/find-blood')}
          className="mb-6 flex items-center space-x-1.5 text-xs font-bold text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-white transition-colors uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search Directory</span>
        </button>

        {/* Profile Card Summary Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-10 border border-slate-100 dark:border-slate-900/60 transition-colors duration-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-8 border-b border-slate-100 dark:border-slate-850">
            <div className="flex items-center space-x-4">
              {donor.avatarUrl ? (
                <img
                  src={donor.avatarUrl}
                  alt={donor.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-100 dark:border-slate-800 flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-red-50/50 dark:bg-red-950/30 text-red-600 dark:text-red-400 flex items-center justify-center text-3xl flex-shrink-0">
                  👤
                </div>
              )}
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none font-display">
                  {donor.name}
                </h1>
                <p className="text-sm text-slate-550 dark:text-slate-400">
                  {donor.gender}, {donor.age} Years Old &bull; {donor.weight} kg
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <BloodGroupBadge group={donor.bloodGroup} size="lg" />
              {donor.availability ? (
                <span className="flex items-center text-green-600 dark:text-green-400 text-sm font-bold bg-green-50/50 dark:bg-green-950/20 px-3.5 py-1.5 rounded-full border border-green-100/60 dark:border-green-900/30">
                  <CheckCircle className="w-4 h-4 mr-1.5" />
                  Available
                </span>
              ) : (
                <span className="flex items-center text-slate-500 dark:text-slate-400 text-sm font-bold bg-slate-50/50 dark:bg-slate-800 px-3.5 py-1.5 rounded-full border border-slate-100 dark:border-slate-700">
                  <XCircle className="w-4 h-4 mr-1.5" />
                  Unavailable
                </span>
              )}
            </div>
          </div>

          {/* Quick Action Contact Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <a
              id="donor-call-link"
              href={`tel:${donor.phone}`}
              className="flex items-center justify-center space-x-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Phone className="w-5 h-5" />
              <span>Call Cell Phone ({donor.phone})</span>
            </a>

            <a
              id="donor-email-link"
              href={`mailto:${donor.email}`}
              className="flex items-center justify-center space-x-2 py-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-800/80 text-slate-800 dark:text-white font-bold rounded-xl transition-all cursor-pointer"
            >
              <Mail className="w-5 h-5 text-slate-400" />
              <span>Send Email Message</span>
            </a>
          </div>

          {/* Expanded Profile Info Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10 pt-8 border-t border-slate-100 dark:border-slate-850">
            
            {/* Left side: Location & Clinical details */}
            <div className="space-y-6">
              <div>
                <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Address & Geography</h3>
                <div className="bg-slate-50/30 dark:bg-slate-900/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-850 space-y-3 text-sm">
                  <div className="flex items-start text-slate-700 dark:text-slate-300">
                    <MapPin className="w-4.5 h-4.5 text-slate-500 dark:text-slate-400 mr-2.5 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white font-display">{donor.area}</p>
                      <p className="text-xs text-slate-550 dark:text-slate-400 mt-0.5">{donor.city}, Resident</p>
                    </div>
                  </div>
                  {donor.address && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-400 text-xs">
                      <strong>Address:</strong> {donor.address}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Donation History</h3>
                <div className="bg-slate-50/30 dark:bg-slate-900/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-850 flex items-center space-x-3 text-sm">
                  <Calendar className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Last Whole Blood Donation Date</p>
                    <p className="font-bold text-slate-800 dark:text-white mt-0.5 font-display">
                      {donor.lastDonation 
                        ? new Date(donor.lastDonation).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) 
                        : 'No previous whole-blood donations logged.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side: Medical Conditions & Compatibility facts */}
            <div className="space-y-6">
              <div>
                <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Clinical Profile</h3>
                <div className="bg-slate-50/30 dark:bg-slate-900/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-850 space-y-3 text-sm">
                  <div className="flex items-start space-x-2 text-slate-700 dark:text-slate-300">
                    <ShieldAlert className="w-4.5 h-4.5 text-orange-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white font-display">Active Medical Conditions</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {donor.medicalConditions || 'No existing diabetes, hypertension, active medications, or allergies logged by donor.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Compatibility Matrix</h3>
                <div className="bg-slate-50/30 dark:bg-slate-900/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-850 space-y-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Can give blood to:</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {compInfo?.canGiveTo.map((g) => (
                        <span key={g} className="px-2 py-0.5 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300 rounded text-xs font-bold">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Can receive blood from:</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {compInfo?.canReceiveFrom.map((g) => (
                        <span key={g} className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded text-xs font-bold">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Quick Notice */}
          <div className="mt-8 p-4 bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100/60 dark:border-blue-900/30 rounded-2xl flex items-start space-x-2 text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
            <Info className="w-4.5 h-4.5 flex-shrink-0 text-blue-500 mt-0.5" />
            <span>
              <strong>Note:</strong> Always verify physical health status, age restrictions, and complete standard cross-matching screening tests in a certified hospital lab suite prior to transfusion.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
