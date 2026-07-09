import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { Link, useNavigate } from 'react-router-dom';
import { collection, addDoc, onSnapshot, query, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { BLOOD_GROUPS, CITIES, BloodGroup, City } from '../utils/constants';
import { EmergencyRequest, RequestCard } from '../components/RequestCard';
import { AlertCircle, CheckCircle, Heart, Phone, Plus, X, Calendar, Activity, ShieldAlert, Award } from 'lucide-react';

export const EmergencyRequests: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'O-' as BloodGroup,
    hospital: '',
    city: 'Quetta' as City,
    unitsNeeded: 1,
    urgency: 'Normal' as 'Critical' | 'High' | 'Normal',
    phone: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    // Real-time listener for emergencyRequests
    const requestsRef = collection(db, 'emergencyRequests');
    const unsubscribe = onSnapshot(
      requestsRef,
      (snapshot) => {
        const reqList: EmergencyRequest[] = [];
        snapshot.forEach((doc) => {
          reqList.push({ id: doc.id, ...doc.data() } as EmergencyRequest);
        });

        // Smart sorting: Pending first, then Urgency (Critical -> High -> Normal), then postedAt (Newest first)
        const urgencyScores = { Critical: 3, High: 2, Normal: 1 };
        
        reqList.sort((a, b) => {
          // 1. Pending first
          if (a.status === 'Pending' && b.status === 'Fulfilled') return -1;
          if (a.status === 'Fulfilled' && b.status === 'Pending') return 1;

          // 2. Urgency rating descending
          const scoreA = urgencyScores[a.urgency] || 0;
          const scoreB = urgencyScores[b.urgency] || 0;
          if (scoreA !== scoreB) return scoreB - scoreA;

          // 3. Date descending
          const dateA = a.postedAt?.seconds ? a.postedAt.seconds * 1000 : new Date(a.postedAt).getTime();
          const dateB = b.postedAt?.seconds ? b.postedAt.seconds * 1000 : new Date(b.postedAt).getTime();
          return dateB - dateA;
        });

        setRequests(reqList);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching emergency requests:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'unitsNeeded') {
      setFormData({ ...formData, [name]: parseInt(value) || 1 });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    if (error) setError(null);
  };

  const handlePostRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be signed in to submit an emergency request.');
      return;
    }

    // Validation
    if (!formData.patientName.trim()) {
      setError('Patient Name is required.');
      return;
    }
    if (!formData.hospital.trim()) {
      setError('Hospital Name is required.');
      return;
    }
    if (!formData.phone.trim()) {
      setError('Contact Phone number is required.');
      return;
    }

    setPosting(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        requesterId: user.uid,
        patientName: formData.patientName,
        bloodGroup: formData.bloodGroup,
        hospital: formData.hospital,
        city: formData.city,
        unitsNeeded: formData.unitsNeeded,
        urgency: formData.urgency,
        phone: formData.phone,
        status: 'Pending',
        postedAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'emergencyRequests'), payload);
      setSuccess('Emergency request posted successfully!');
      
      // Reset form
      setFormData({
        patientName: '',
        bloodGroup: 'O-',
        hospital: '',
        city: 'Quetta',
        unitsNeeded: 1,
        urgency: 'Normal',
        phone: user.phone || '',
      });

      // Close drawer slightly delayed
      setTimeout(() => {
        setShowForm(false);
        setSuccess(null);
      }, 1500);

    } catch (err) {
      console.error('Error posting request:', err);
      setError('Failed to submit request. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const handleFulfillRequest = async (id: string) => {
    try {
      const reqRef = doc(db, 'emergencyRequests', id);
      await updateDoc(reqRef, {
        status: 'Fulfilled'
      });
    } catch (err) {
      console.error('Error fulfilling request:', err);
    }
  };

  const activeRequests = requests.filter((r) => r.status === 'Pending');

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page title and header actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-4xl flex items-center space-x-2 font-display">
              <span>Emergency Blood Feed</span>
              <span className="text-red-600 animate-pulse">❤️</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm max-w-2xl">
              Real-time directory of urgent patient requests. If you match any listed blood group, please contact the hospital or family immediately.
            </p>
          </div>

          <button
            id="open-post-request-btn"
            onClick={() => {
              if (!user) {
                navigate('/login', { state: { from: { pathname: '/emergency' } } });
              } else {
                setShowForm(!showForm);
              }
            }}
            className="w-full sm:w-auto px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
          >
            {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            <span>{showForm ? 'Close Request Form' : 'Post Emergency Request'}</span>
          </button>
        </div>

        {/* Sliding / Toggled Post Form */}
        {showForm && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-900/60 mb-10 transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <Heart className="w-6 h-6 text-red-600 fill-current animate-pulse" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Submit Urgent Blood Request</h2>
            </div>

            <form id="emergency-post-form" onSubmit={handlePostRequest} className="space-y-6">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Patient Name */}
                <div>
                  <label htmlFor="patientName" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Patient Full Name</label>
                  <input
                    id="patientName"
                    name="patientName"
                    type="text"
                    required
                    value={formData.patientName}
                    onChange={handleChange}
                    placeholder="e.g. Jane Doe"
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 text-sm transition-colors"
                  />
                </div>

                {/* Blood Group */}
                <div>
                  <label htmlFor="bloodGroup" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Required Blood Group</label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 font-bold focus:outline-none focus:border-red-500 text-sm transition-colors cursor-pointer"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                {/* Units Needed */}
                <div>
                  <label htmlFor="unitsNeeded" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Units Needed (Packs)</label>
                  <input
                    id="unitsNeeded"
                    name="unitsNeeded"
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={formData.unitsNeeded}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-red-500 text-sm transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Hospital */}
                <div>
                  <label htmlFor="hospital" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Hospital Name / Address</label>
                  <input
                    id="hospital"
                    name="hospital"
                    type="text"
                    required
                    value={formData.hospital}
                    onChange={handleChange}
                    placeholder="e.g. Sandeman Provincial Hospital, Quetta"
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 text-sm transition-colors"
                  />
                </div>

                {/* City */}
                <div>
                  <label htmlFor="city" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">City</label>
                  <select
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-red-500 text-sm transition-colors cursor-pointer"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Contact Phone */}
                <div>
                  <label htmlFor="phone" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Emergency Cell Phone</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+92 (333) 123-4567"
                    className="block w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Urgency and Submission */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest animate-none">Urgency Level:</span>
                  <div className="flex space-x-1.5">
                    {['Normal', 'High', 'Critical'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData({ ...formData, urgency: level as any })}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          formData.urgency === level
                            ? level === 'Critical'
                              ? 'bg-red-600 text-white shadow-xs'
                              : level === 'High'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  id="submit-request-btn"
                  type="submit"
                  disabled={posting}
                  className="w-full sm:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer"
                >
                  {posting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Post Emergency Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Live requests statistics bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-900/60 mb-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 dark:text-slate-400 gap-4 text-center">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-full mr-2 animate-ping" />
              <strong>{activeRequests.length} Active Emergency Requests</strong>
            </span>
            <span className="hidden sm:inline">|</span>
            <span>{requests.length - activeRequests.length} Fulfilled Requests</span>
          </div>
          <span className="font-mono text-[10px]">Real-time Database sync active</span>
        </div>

        {/* Loading / Empty / Grid render */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading active emergency request feed...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-16 border border-slate-100 dark:border-slate-900/60 text-center space-y-4">
            <div className="w-20 h-20 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto text-4xl">
              🕊️
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">No Emergency Requests active</h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 max-w-md mx-auto">
              All listed medical supply request profiles have been fully fulfilled! Stand proud, community. If you need to submit a request, click "Post Emergency Request" above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {requests.map((req) => (
              <RequestCard
                key={req.id}
                request={req}
                canFulfill={user ? req.requesterId === user.uid : false}
                onFulfill={handleFulfillRequest}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
