import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, onSnapshot, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { DonorData } from '../components/DonorCard';
import { EmergencyRequest, RequestCard } from '../components/RequestCard';
import { StatCard } from '../components/StatCard';
import { Heart, Activity, Search, FileText, Calendar, ShieldCheck, CheckCircle, Clock, AlertCircle, ToggleLeft, ToggleRight, Edit, Eye } from 'lucide-react';
import jsPDF from 'jspdf';

export const Dashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [donorProfile, setDonorProfile] = useState<DonorData | null>(null);
  const [myRequests, setMyRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);

  useEffect(() => {
    if (!user) return;

    // 1. Fetch donor profile
    const fetchDonorProfile = async () => {
      try {
        const donorRef = doc(db, 'donors', user.uid);
        const donorSnap = await getDoc(donorRef);
        if (donorSnap.exists()) {
          setDonorProfile({ id: donorSnap.id, ...donorSnap.data() } as DonorData);
        } else {
          setDonorProfile(null);
        }
      } catch (err) {
        console.error('Error fetching donor profile:', err);
      }
    };

    // 2. Fetch user's posted emergency requests
    const requestsRef = collection(db, 'emergencyRequests');
    const q = query(requestsRef, where('requesterId', '==', user.uid));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const requestsData: EmergencyRequest[] = [];
        snapshot.forEach((doc) => {
          requestsData.push({ id: doc.id, ...doc.data() } as EmergencyRequest);
        });
        // Sort: Pending first, then recency
        requestsData.sort((a, b) => {
          if (a.status === 'Pending' && b.status === 'Fulfilled') return -1;
          if (a.status === 'Fulfilled' && b.status === 'Pending') return 1;
          return 0;
        });
        setMyRequests(requestsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching emergency requests:', error);
        setLoading(false);
      }
    );

    fetchDonorProfile();

    return () => unsubscribe();
  }, [user]);

  const toggleAvailability = async () => {
    if (!user || !donorProfile) return;
    setUpdatingAvailability(true);
    try {
      const donorRef = doc(db, 'donors', user.uid);
      const newAvailability = !donorProfile.availability;
      await updateDoc(donorRef, {
        availability: newAvailability
      });
      setDonorProfile({
        ...donorProfile,
        availability: newAvailability
      });
    } catch (err) {
      console.error('Error updating availability:', err);
    } finally {
      setUpdatingAvailability(false);
    }
  };

  const handleFulfillRequest = async (requestId: string) => {
    try {
      const reqRef = doc(db, 'emergencyRequests', requestId);
      await updateDoc(reqRef, {
        status: 'Fulfilled'
      });
    } catch (err) {
      console.error('Error fulfilling request:', err);
    }
  };

  // Generate Donor Card PDF (Bonus Feature)
  const generatePDFCard = () => {
    if (!donorProfile || !user) return;

    const docPdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [85.6, 53.98] // standard ID card dimensions (credit card size)
    });

    // Dark Red Header
    docPdf.setFillColor(183, 28, 28); // #B71C1C
    docPdf.rect(0, 0, 85.6, 18, 'F');

    // Title text
    docPdf.setTextColor(255, 255, 255);
    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(11);
    docPdf.text('BLOOD DONOR IDENTITY CARD', 42.8, 8, { align: 'center' });
    docPdf.setFontSize(7);
    docPdf.text('BloodSync Lifesaving Network', 42.8, 13, { align: 'center' });

    // Body area
    docPdf.setFillColor(255, 255, 255);
    docPdf.rect(0, 18, 85.6, 35.98, 'F');

    // Details label column
    docPdf.setTextColor(100, 116, 139);
    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(6.5);
    docPdf.text('NAME:', 6, 26);
    docPdf.text('DONOR ID:', 6, 31);
    docPdf.text('CITY:', 6, 36);
    docPdf.text('PHONE:', 6, 41);
    docPdf.text('LAST DONATION:', 6, 46);

    // Details values column
    docPdf.setTextColor(17, 24, 39);
    docPdf.setFont('helvetica', 'normal');
    docPdf.setFontSize(6.5);
    docPdf.text(donorProfile.name.toUpperCase(), 23, 26);
    docPdf.text(user.uid.slice(0, 8).toUpperCase(), 23, 31);
    docPdf.text(donorProfile.city, 23, 36);
    docPdf.text(donorProfile.phone, 23, 41);
    docPdf.text(donorProfile.lastDonation || 'No previous donation log', 23, 46);

    // Blood group badge on the right
    docPdf.setFillColor(220, 38, 38); // #DC2626
    docPdf.rect(63, 24, 16, 16, 'F');
    docPdf.setTextColor(255, 255, 255);
    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(12);
    docPdf.text(donorProfile.bloodGroup, 71, 33, { align: 'center' });
    docPdf.setFontSize(5);
    docPdf.text('TYPE', 71, 38, { align: 'center' });

    // Footer lines
    docPdf.setFillColor(30, 58, 138); // Blue #1E3A8A
    docPdf.rect(0, 50.98, 85.6, 3, 'F');
    docPdf.setTextColor(255, 255, 255);
    docPdf.setFontSize(4.5);
    docPdf.text('If found, please return to BloodSync network support.', 42.8, 52.8, { align: 'center' });

    // Save PDF
    docPdf.save(`BloodSync_DonorCard_${donorProfile.bloodGroup}.pdf`);
  };

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    if (!donorProfile) return 30; // standard register count
    let fields = [
      donorProfile.bloodGroup,
      donorProfile.age,
      donorProfile.gender,
      donorProfile.city,
      donorProfile.area,
      donorProfile.weight,
      donorProfile.address,
      donorProfile.phone,
    ];
    let filledCount = fields.filter((f) => !!f).length;
    return Math.round((filledCount / fields.length) * 70) + 30; // 30% for registering, up to 100%
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 dark:text-slate-500 font-medium font-sans">Loading your stats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 lg:p-8 border border-slate-100 dark:border-slate-900/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {donorProfile?.avatarUrl ? (
              <img
                src={donorProfile.avatarUrl}
                alt={user?.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-slate-100 dark:border-slate-800 shadow-xs flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
            )}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
                Welcome Back, {user?.name}!
              </h1>
              <p className="text-slate-400 dark:text-slate-500 text-sm">
                Keep your availability status up-to-date to ensure emergency support responders can reach you.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Link
              id="dash-edit-profile-btn"
              to="/become-donor"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition-all flex items-center space-x-1 cursor-pointer shadow-xs"
            >
              <Edit className="w-4 h-4" />
              <span>{donorProfile ? 'Edit Donor Profile' : 'Register as Donor'}</span>
            </Link>
            
            <Link
              id="dash-find-blood-btn"
              to="/find-blood"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-all flex items-center space-x-1 cursor-pointer shadow-xs"
            >
              <Search className="w-4 h-4" />
              <span>Find Blood Donors</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Warning if not registered */}
        {!donorProfile && (
          <div className="mt-6 p-5 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100/60 dark:border-amber-900/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3 text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold font-display">You are not registered as a Donor yet!</p>
                <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                  Fill out your clinical background, blood type, and city to appear in local search queries and start saving lives.
                </p>
              </div>
            </div>
            <Link
              to="/become-donor"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
            >
              Complete Donor Setup
            </Link>
          </div>
        )}

        {/* Dashboard Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          
          {/* Blood Group */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 transition-all flex items-center space-x-4">
            <div className="p-3.5 rounded-xl bg-red-50/50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xl font-bold">
              🩸
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Blood Type</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                {donorProfile ? donorProfile.bloodGroup : 'None'}
              </p>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 transition-all flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-green-50/50 dark:bg-green-950/40 text-green-600 dark:text-green-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Availability</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {donorProfile?.availability ? 'Active Donor' : 'Inactive'}
                </p>
              </div>
            </div>
            {donorProfile && (
              <button
                onClick={toggleAvailability}
                disabled={updatingAvailability}
                className="text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                title="Toggle donation status"
              >
                {donorProfile.availability ? (
                  <ToggleRight className="w-10 h-10 text-green-600 dark:text-green-400" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                )}
              </button>
            )}
          </div>

          {/* Donations Counter */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 transition-all flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Donations Count</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
                {donorProfile ? '1' : '0'} Logged
              </p>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 transition-all flex flex-col justify-center">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Profile Completion</p>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{calculateProfileCompletion()}%</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${calculateProfileCompletion()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dynamic Card actions */}
        {donorProfile && (
          <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-50/50 dark:bg-red-950/30 text-red-600 dark:text-red-400 flex items-center justify-center rounded-xl text-2xl">
                💳
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white font-display">Lifesaving Donor ID Card</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Export your official BloodSync verified donor details as a beautiful digital wallet ID card PDF.</p>
              </div>
            </div>
            <button
              onClick={generatePDFCard}
              className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer shadow-xs"
            >
              Download Donor ID Card
            </button>
          </div>
        )}

        {/* Bottom grid: My Requests & Quick Resources */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          
          {/* User's Posted Emergency Requests */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight font-display">My Emergency Requests</h2>
              <Link
                to="/emergency"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center"
              >
                <span>Post New Request</span>
                <span className="ml-1">→</span>
              </Link>
            </div>

            {myRequests.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 border border-slate-100 dark:border-slate-900/60 text-center space-y-3">
                <div className="w-16 h-16 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto text-3xl">
                  📋
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">No requests active</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
                  You haven't posted any emergency requests yet. If a patient requires urgent blood supply assistance, click "Post New Request" to publish to the public feed.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myRequests.map((req) => (
                  <RequestCard
                    key={req.id}
                    request={req}
                    canFulfill={true}
                    onFulfill={handleFulfillRequest}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Quick Info / Guidelines list */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight font-display">Clinical Quick Facts</h2>
            
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 space-y-4">
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center">
                  <span className="text-red-500 mr-2">🩸</span>
                  Who can receive your blood?
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
                  {donorProfile ? (
                    `Since your group is ${donorProfile.bloodGroup}, you can safely donate blood to patients with groups: ${
                      donorProfile.bloodGroup === 'O-' ? 'All Groups (Universal Donor)' : donorProfile.bloodGroup === 'AB+' ? 'AB+' : donorProfile.bloodGroup
                    }.`
                  ) : (
                    'Register your donor details to view specific compatibility rules for your group.'
                  )}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center">
                  <span className="text-blue-500 mr-2">📅</span>
                  Donation Frequency
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
                  Healthy males can donate whole whole blood every 12 weeks, and healthy females can donate whole blood every 16 weeks to ensure optimal iron level recovery.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center">
                  <span className="text-green-500 mr-2">🩺</span>
                  Pre-donation prep
                </h3>
                <ul className="text-xs text-slate-400 dark:text-slate-400 space-y-1.5 list-disc pl-4">
                  <li>Drink plenty of water (at least 3-4 glasses)</li>
                  <li>Eat a light, non-fatty meal beforehand</li>
                  <li>Avoid vigorous physical exercises for 12h</li>
                  <li>Have at least 6-8 hours of continuous sleep</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
