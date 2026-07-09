import React, { useState } from 'react';
import { MapPin, Phone, Hospital, Calendar, Heart, ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { BloodGroupBadge } from './BloodGroupBadge';

export interface EmergencyRequest {
  id: string;
  requesterId: string;
  patientName: string;
  bloodGroup: string;
  hospital: string;
  city: string;
  unitsNeeded: number;
  urgency: 'Critical' | 'High' | 'Normal';
  phone: string;
  status: 'Pending' | 'Fulfilled';
  postedAt: any; // Can be Firebase Timestamp or ISO string
}

interface RequestCardProps {
  request: EmergencyRequest;
  onFulfill?: (id: string) => void;
  canFulfill?: boolean;
}

export const RequestCard: React.FC<RequestCardProps> = ({
  request,
  onFulfill,
  canFulfill = false
}) => {
  const [showPhone, setShowPhone] = useState(false);

  // Urgency colors mapping
  const urgencyStyles = {
    Critical: 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-900',
    High: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900',
    Normal: 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-900',
  };

  const formattedDate = () => {
    if (!request.postedAt) return '';
    const date = request.postedAt.seconds 
      ? new Date(request.postedAt.seconds * 1000) 
      : new Date(request.postedAt);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900/60 hover:border-slate-200 dark:hover:border-slate-800 transition-all duration-200">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-2">
            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${urgencyStyles[request.urgency]}`}>
              {request.urgency} Urgency
            </span>
            {request.status === 'Fulfilled' ? (
              <span className="bg-green-50 text-green-700 border border-green-100 dark:bg-green-950/20 dark:text-green-300 dark:border-green-900/40 px-2.5 py-0.5 rounded-lg text-xs font-semibold flex items-center">
                <CheckCircle className="w-3 h-3 mr-1" />
                Fulfilled
              </span>
            ) : (
              <span className="bg-orange-50 text-orange-700 border border-orange-100 dark:bg-orange-950/20 dark:text-orange-300 dark:border-orange-900/40 px-2.5 py-0.5 rounded-lg text-xs font-semibold flex items-center">
                <Clock className="w-3 h-3 mr-1 animate-pulse" />
                Needed
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-3">
            Patient: {request.patientName}
          </h3>
        </div>
        <BloodGroupBadge group={request.bloodGroup} size="lg" />
      </div>

      <div className="mt-4 space-y-3 border-t border-b border-slate-50 dark:border-slate-900/60 py-4">
        <div className="flex items-start text-sm text-slate-600 dark:text-slate-300">
          <Hospital className="w-4 h-4 text-slate-500 dark:text-slate-400 mr-2.5 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{request.hospital}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Location of treatment</p>
          </div>
        </div>

        <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
          <MapPin className="w-4 h-4 text-slate-500 dark:text-slate-400 mr-2.5 flex-shrink-0" />
          <span>City: <strong className="text-slate-800 dark:text-slate-200">{request.city}</strong></span>
        </div>

        <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
          <Heart className="w-4 h-4 text-red-500 mr-2.5 flex-shrink-0 fill-red-500/10" />
          <span>Required Units: <strong className="text-red-600 dark:text-red-400 font-bold">{request.unitsNeeded} Units</strong></span>
        </div>

        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5 mr-1.5" />
          <span>Posted on {formattedDate()}</span>
        </div>
      </div>

      {showPhone && (
        <div className="mt-4 p-3 bg-red-50/50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/30 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-red-600 dark:text-red-400" />
            <a href={`tel:${request.phone}`} className="text-sm font-bold text-red-700 dark:text-red-400 hover:underline">{request.phone}</a>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Call Requester</span>
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setShowPhone(!showPhone)}
          className="flex-1 py-2.5 border border-red-100 dark:border-red-950 text-red-600 dark:text-red-400 rounded-xl text-sm font-bold hover:bg-red-50 dark:hover:bg-red-950/20 transition-all flex items-center justify-center space-x-1"
        >
          <Phone className="w-4 h-4" />
          <span>{showPhone ? 'Hide Contact' : 'Contact'}</span>
        </button>

        {canFulfill && request.status === 'Pending' && onFulfill && (
          <button
            onClick={() => onFulfill(request.id)}
            className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm shadow-green-600/10"
          >
            Mark Fulfilled
          </button>
        )}
      </div>
    </div>
  );
};
