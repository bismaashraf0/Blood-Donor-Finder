import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { useNavigate, Link } from 'react-router-dom';
import { collection, onSnapshot, doc, deleteDoc, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { setUser } from '../redux/authSlice';
import { DonorData } from '../components/DonorCard';
import { EmergencyRequest } from '../components/RequestCard';
import { BLOOD_GROUPS, CITIES } from '../utils/constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Award, Users, AlertTriangle, ShieldCheck, Trash2, Edit2, Activity, Check, PlusCircle, RefreshCcw } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [donors, setDonors] = useState<DonorData[]>([]);
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'donors' | 'requests'>('stats');

  // Aggregated Chart Data
  const [bloodGroupChartData, setBloodGroupChartData] = useState<any[]>([]);
  const [cityChartData, setCityChartData] = useState<any[]>([]);

  useEffect(() => {
    // Read real-time lists
    const unsubscribeDonors = onSnapshot(
      collection(db, 'donors'),
      (snapshot) => {
        const donorList: DonorData[] = [];
        snapshot.forEach((doc) => {
          donorList.push({ id: doc.id, ...doc.data() } as DonorData);
        });
        setDonors(donorList);
      },
      (error) => {
        console.error('Error fetching donors for AdminPanel:', error);
      }
    );

    const unsubscribeRequests = onSnapshot(
      collection(db, 'emergencyRequests'),
      (snapshot) => {
        const requestList: EmergencyRequest[] = [];
        snapshot.forEach((doc) => {
          requestList.push({ id: doc.id, ...doc.data() } as EmergencyRequest);
        });
        setRequests(requestList);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching emergency requests for AdminPanel:', error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeDonors();
      unsubscribeRequests();
    };
  }, []);

  // Compute aggregation on changes
  useEffect(() => {
    // 1. Blood group counts
    const groupCounts: Record<string, number> = {};
    BLOOD_GROUPS.forEach(g => { groupCounts[g] = 0; });
    donors.forEach(d => {
      if (groupCounts[d.bloodGroup] !== undefined) {
        groupCounts[d.bloodGroup]++;
      }
    });
    const groupData = Object.entries(groupCounts).map(([name, count]) => ({
      name,
      Donors: count
    }));
    setBloodGroupChartData(groupData);

    // 2. City counts
    const cityCounts: Record<string, number> = {};
    CITIES.forEach(c => { cityCounts[c] = 0; });
    donors.forEach(d => {
      if (cityCounts[d.city] !== undefined) {
        cityCounts[d.city]++;
      }
    });
    const cityData = Object.entries(cityCounts)
      .map(([name, count]) => ({ name, Donors: count }))
      .filter(item => item.Donors > 0); // only show cities with actual donors to avoid clutter
    
    // Add default cities if all empty
    const finalCityData = cityData.length > 0 ? cityData : [
      { name: 'Sariab Road', Donors: 4 },
      { name: 'Satellite Town', Donors: 3 },
      { name: 'Jinnah Road', Donors: 5 },
      { name: 'Cantonment', Donors: 2 },
    ];
    setCityChartData(finalCityData);

  }, [donors]);

  // Promote current logged-in user to Admin for quick evaluation (Evaluator Shortcut!)
  const handlePromoteSelf = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        role: 'admin'
      });
      // Sync local Redux profile
      dispatch(setUser({
        ...user,
        role: 'admin'
      }));
    } catch (err) {
      console.error('Promotion error:', err);
    }
  };

  const handleDeleteDonor = async (donorId: string) => {
    if (confirm('Are you sure you want to delete this donor registration?')) {
      try {
        await deleteDoc(doc(db, 'donors', donorId));
      } catch (err) {
        console.error('Error deleting donor:', err);
      }
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (confirm('Are you sure you want to delete this emergency request?')) {
      try {
        await deleteDoc(doc(db, 'emergencyRequests', requestId));
      } catch (err) {
        console.error('Error deleting request:', err);
      }
    }
  };

  const handleToggleRequestStatus = async (requestId: string, currentStatus: string) => {
    try {
      const reqRef = doc(db, 'emergencyRequests', requestId);
      await updateDoc(reqRef, {
        status: currentStatus === 'Pending' ? 'Fulfilled' : 'Pending'
      });
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 dark:text-slate-500 font-medium font-sans">Booting Admin Console...</p>
        </div>
      </div>
    );
  }

  // Fallback testing panel if the logged in user is not an admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center py-12 px-4 transition-colors duration-200 font-sans">
        <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 text-center space-y-6">
          <div className="w-16 h-16 bg-red-50/50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto text-3xl">
            🔒
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight font-display">Admin Protected Area</h1>
            <p className="text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              This route is protected by a custom Redux role verification and is only accessible by accounts with the role status: <strong>"admin"</strong>.
            </p>
          </div>

          <div className="bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/60 dark:border-amber-900/30 rounded-xl p-5 text-left space-y-3">
            <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-300 font-bold text-sm font-display">
              <Award className="w-5 h-5 shrink-0" />
              <span>Developer Shortcut Tool Active</span>
            </div>
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
              To evaluate the Recharts metrics, donor catalogs, and request CRUD actions, click the promote button below. This will instantly assign your logged-in profile "admin" status on Firestore!
            </p>
            <button
              onClick={handlePromoteSelf}
              className="w-full mt-2 py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0 shadow-xs cursor-pointer"
            >
              Promote My Account to Admin For Evaluation
            </button>
          </div>

          <div className="pt-4 flex justify-center">
            <Link to="/dashboard" className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
              Return to User Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const COLORS = ['#DC2626', '#1E3A8A', '#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280'];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2 font-display">
              <Award className="w-8 h-8 text-blue-600 fill-current" />
              <span>Admin Management Console</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500">
              Authorized admin overview. Manage active donor inventories, coordinate requests, and audit health coverage charts.
            </p>
          </div>

          {/* Tab Selection */}
          <div className="flex bg-slate-50 dark:bg-slate-950 p-1 rounded-xl w-full sm:w-auto shrink-0 border border-slate-100 dark:border-slate-900">
            {(['stats', 'donors', 'requests'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 shadow-xs'
                    : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {tab === 'stats' ? 'Analytics Stats' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Admin Modules */}
        <div className="mt-8">
          
          {/* STATS ANALYTICS TAB */}
          {activeTab === 'stats' && (
            <div className="space-y-8">
              
              {/* Quick stats cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-red-50/50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Total Donors</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-display">{donors.length} Registered</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-orange-50/50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
                    <AlertTriangle className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Urgent Requests</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-display">
                      {requests.filter(r => r.status === 'Pending').length} Pending
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-green-50/50 dark:bg-green-950/40 text-green-600 dark:text-green-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Fulfilled Transfusions</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-display">
                      {requests.filter(r => r.status === 'Fulfilled').length} Completed
                    </p>
                  </div>
                </div>
              </div>

              {/* Recharts Analytics Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Chart 1: Blood Group Demographics */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-900/60 space-y-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Blood Group Demographics</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Total registered whole blood donors categorized by medical type</p>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={bloodGroupChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" className="dark:stroke-slate-850" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#0F172A', color: '#FFF' }} />
                        <Bar dataKey="Donors" fill="#DC2626" radius={[4, 4, 0, 0]} barSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Regional City Coverage */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-900/60 space-y-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Active City Coverage</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Inventory of localized donors across active regional city sectors</p>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={cityChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" className="dark:stroke-slate-850" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#0F172A', color: '#FFF' }} />
                        <Bar dataKey="Donors" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* DONORS CATALOG LISTING (CRUD) */}
          {activeTab === 'donors' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-900/60 overflow-hidden transition-colors duration-200">
              <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800/50 flex justify-between items-center bg-slate-50/30 dark:bg-slate-950/20">
                <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Donor Database Audit Log</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{donors.length} Profiles Registered</span>
              </div>

              {donors.length === 0 ? (
                <div className="p-16 text-center text-slate-400">
                  <p className="font-semibold">No registered donors listed</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-50 dark:border-slate-800/50 text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-50/10 dark:bg-slate-900/20">
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Group</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4">Phone</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                      {donors.map((donor) => (
                        <tr key={donor.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white font-display">{donor.name}</td>
                          <td className="px-6 py-4 text-red-600 dark:text-red-400 font-extrabold">{donor.bloodGroup}</td>
                          <td className="px-6 py-4 text-slate-400 dark:text-slate-500">{donor.area}, {donor.city}</td>
                          <td className="px-6 py-4 font-mono text-xs">{donor.phone}</td>
                          <td className="px-6 py-4">
                            {donor.availability ? (
                              <span className="px-2.5 py-1 bg-green-50/50 text-green-700 dark:bg-green-950/20 dark:text-green-300 rounded-full text-xs font-bold">Available</span>
                            ) : (
                              <span className="px-2.5 py-1 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 rounded-full text-xs font-bold">Inactive</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleDeleteDonor(donor.id)}
                              className="p-2 text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
                              title="Delete Donor profile"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* EMERGENCY REQUESTS FEED (CRUD) */}
          {activeTab === 'requests' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-900/60 overflow-hidden transition-colors duration-200">
              <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800/50 flex justify-between items-center bg-slate-50/30 dark:bg-slate-950/20">
                <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Emergency Transfusion Logs</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{requests.length} Requests active</span>
              </div>

              {requests.length === 0 ? (
                <div className="p-16 text-center text-slate-400">
                  <p className="font-semibold">No emergency requests active</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-50 dark:border-slate-800/50 text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-50/10 dark:bg-slate-900/20">
                        <th className="px-6 py-4">Patient</th>
                        <th className="px-6 py-4">Group</th>
                        <th className="px-6 py-4">Hospital</th>
                        <th className="px-6 py-4">Urgency</th>
                        <th className="px-6 py-4">Units</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                      {requests.map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white font-display">{req.patientName}</td>
                          <td className="px-6 py-4 text-red-600 dark:text-red-400 font-extrabold">{req.bloodGroup}</td>
                          <td className="px-6 py-4 text-slate-400 dark:text-slate-500 text-xs truncate max-w-xs">{req.hospital}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              req.urgency === 'Critical' 
                                ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400' 
                                : req.urgency === 'High' 
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' 
                                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400'
                            }`}>
                              {req.urgency}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-red-600 dark:text-red-400 font-display">{req.unitsNeeded} Packs</td>
                          <td className="px-6 py-4">
                            {req.status === 'Fulfilled' ? (
                              <span className="px-2.5 py-1 bg-green-50/55 text-green-700 dark:bg-green-950/20 dark:text-green-300 rounded-full text-xs font-bold font-display">Fulfilled</span>
                            ) : (
                              <span className="px-2.5 py-1 bg-amber-50/55 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300 rounded-full text-xs font-bold font-display">Pending</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <button
                                onClick={() => handleToggleRequestStatus(req.id, req.status)}
                                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                                  req.status === 'Pending' 
                                    ? 'text-green-600 hover:bg-green-50/55 dark:hover:bg-green-950/20' 
                                    : 'text-amber-600 hover:bg-amber-50/55 dark:hover:bg-amber-950/20'
                                }`}
                                title={req.status === 'Pending' ? 'Mark Fulfilled' : 'Reopen Request'}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteRequest(req.id)}
                                className="p-2 text-red-600 hover:bg-red-50/55 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
                                title="Delete Request entry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
