import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, CheckCircle, XCircle, User } from 'lucide-react';
import { BloodGroupBadge } from './BloodGroupBadge';

export interface DonorData {
  id: string;
  name: string;
  bloodGroup: string;
  age: number;
  gender: string;
  city: string;
  area: string;
  weight: number;
  address: string;
  lastDonation: string;
  medicalConditions: string;
  availability: boolean;
  phone: string;
  email: string;
  avatarUrl?: string;
}

interface DonorCardProps {
  donor: DonorData;
}

export const DonorCard: React.FC<DonorCardProps> = ({ donor }) => {
  const [showContact, setShowContact] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-800 transition-all duration-200 font-sans">
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          {donor.avatarUrl ? (
            <img
              src={donor.avatarUrl}
              alt={donor.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800 flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-red-600 dark:text-red-400 flex-shrink-0">
              <User className="w-5 h-5" />
            </div>
          )}
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
              {donor.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {donor.gender}, {donor.age} years
            </p>
          </div>
        </div>
        <BloodGroupBadge group={donor.bloodGroup} />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
          <MapPin className="w-4 h-4 text-slate-500 dark:text-slate-450 mr-2 flex-shrink-0" />
          <span>{donor.area}, {donor.city}</span>
        </div>

        <div className="flex items-center text-sm">
          {donor.availability ? (
            <span className="flex items-center text-green-700 dark:text-green-400 text-xs font-semibold bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/40 px-2.5 py-1 rounded-lg">
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              Available to Donate
            </span>
          ) : (
            <span className="flex items-center text-slate-550 dark:text-slate-400 text-xs font-semibold bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 px-2.5 py-1 rounded-lg">
              <XCircle className="w-3.5 h-3.5 mr-1" />
              Unavailable
            </span>
          )}
        </div>
      </div>

      {showContact && (
        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-900/65 space-y-2 text-xs">
          <div className="flex items-center text-slate-700 dark:text-slate-200">
            <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
            <a href={`tel:${donor.phone}`} className="hover:underline font-semibold">{donor.phone}</a>
          </div>
          <div className="flex items-center text-slate-700 dark:text-slate-200">
            <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
            <a href={`mailto:${donor.email}`} className="hover:underline font-semibold">{donor.email}</a>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-2">
        <button
          onClick={() => setShowContact(!showContact)}
          className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-semibold border border-slate-100 dark:border-slate-800 transition-all"
        >
          {showContact ? 'Hide Contact' : 'Contact'}
        </button>
        <Link
          to={`/donor/${donor.id}`}
          className="w-full text-center py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm"
        >
          View Profile
        </Link>
      </div>
    </div>
  );
};
