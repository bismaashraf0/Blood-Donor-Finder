import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { BLOOD_GROUPS, CITIES, BloodGroup, City } from '../utils/constants';
import { DonorCard, DonorData } from '../components/DonorCard';
import { Search, Filter, AlertCircle, RefreshCw } from 'lucide-react';

export const FindBlood: React.FC = () => {
  const location = useLocation();

  const [donors, setDonors] = useState<DonorData[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [areaSearch, setAreaSearch] = useState<string>('');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);

  useEffect(() => {
    // Read query parameter from URL if exists
    const params = new URLSearchParams(location.search);
    const groupParam = params.get('group');
    if (groupParam && BLOOD_GROUPS.includes(groupParam as any)) {
      setSelectedGroup(groupParam);
    }
  }, [location]);

  useEffect(() => {
    // Set up real-time listener to Firestore 'donors' collection
    const donorsRef = collection(db, 'donors');
    const unsubscribe = onSnapshot(
      donorsRef,
      (snapshot) => {
        const donorsData: DonorData[] = [];
        snapshot.forEach((doc) => {
          donorsData.push({ id: doc.id, ...doc.data() } as DonorData);
        });
        setDonors(donorsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching donors:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filter computation
  const filteredDonors = donors.filter((donor) => {
    const matchGroup = selectedGroup === 'All' || donor.bloodGroup === selectedGroup;
    const matchCity = selectedCity === 'All' || donor.city === selectedCity;
    const matchArea = !areaSearch.trim() || donor.area.toLowerCase().includes(areaSearch.toLowerCase());
    const matchAvailability = !onlyAvailable || donor.availability;

    return matchGroup && matchCity && matchArea && matchAvailability;
  });

  const clearFilters = () => {
    setSelectedGroup('All');
    setSelectedCity('All');
    setAreaSearch('');
    setOnlyAvailable(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-left space-y-2 mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl font-display">
            Search Registered Blood Donors
          </h1>
          <p className="text-slate-400 dark:text-slate-500 text-sm max-w-2xl">
            Locate blood donors in your area instantly. Filter by blood type, city, availability, and contact them directly to request assistance.
          </p>
        </div>

        {/* Filters Section */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 mb-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50 dark:border-slate-800/50 mb-6">
            <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold">
              <Filter className="w-5 h-5 text-red-600" />
              <h2 className="font-display">Search & Filter Panel</h2>
            </div>
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center space-x-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            {/* Blood Group Select */}
            <div>
              <label htmlFor="filter-blood" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Blood Group</label>
              <select
                id="filter-blood"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:border-red-500 text-sm font-semibold transition-colors cursor-pointer"
              >
                <option value="All">All Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {/* City Select */}
            <div>
              <label htmlFor="filter-city" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">City</label>
              <select
                id="filter-city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:border-red-500 text-sm font-semibold transition-colors cursor-pointer"
              >
                <option value="All">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Area Search Input */}
            <div>
              <label htmlFor="filter-area" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Neighborhood / Area</label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="filter-area"
                  type="text"
                  value={areaSearch}
                  onChange={(e) => setAreaSearch(e.target.value)}
                  placeholder="e.g. Sariab Road"
                  className="w-full pl-9 pr-4 py-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:border-red-500 text-sm placeholder-slate-400 transition-colors"
                />
              </div>
            </div>

            {/* Availability Checkbox */}
            <div className="flex items-center h-12">
              <input
                id="filter-available"
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-5 h-5 accent-red-600 rounded cursor-pointer"
              />
              <label htmlFor="filter-available" className="ml-3 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                Show Only Available
              </label>
            </div>
          </div>
        </div>

        {/* Loading / Results display */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading donor database...</p>
          </div>
        ) : filteredDonors.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-16 border border-slate-100 dark:border-slate-900/60 text-center space-y-4">
            <div className="w-20 h-20 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto text-4xl">
              🔍
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">No Matching Donors Found</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              We couldn't find any registered donors matching those filters. Try searching with a broader group, general city, or uncheck the availability toggle.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
            >
              Clear Search Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Found {filteredDonors.length} Lifesaving Donor Matches
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredDonors.map((donor) => (
                <DonorCard key={donor.id} donor={donor} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
