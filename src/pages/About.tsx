import React from 'react';
import { Heart, Shield, Users, Target, HelpCircle } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-16 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Intro */}
        <div className="text-center space-y-4">
          <Heart className="w-10 h-10 text-red-600 fill-red-600/10 mx-auto animate-pulse" />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
            About BloodSync Network
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Connecting kind hearts with critical emergencies. BloodSync is a non-profit open-source initiative designed to streamline and accelerate localized whole blood donation channels in real-time.
          </p>
        </div>

        {/* Mission and Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 space-y-4">
            <div className="w-10 h-10 bg-red-50/50 dark:bg-red-950/30 text-red-600 dark:text-red-400 flex items-center justify-center rounded-xl text-lg">
              🎯
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Our Lifesaving Mission</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              To leverage modern software engineering to ensure no patient ever suffers or perishes due to blood shortage delays. We aim to make blood matching entirely instantaneous, direct, and accessible to anyone, anywhere.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-900/60 space-y-4">
            <div className="w-10 h-10 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center rounded-xl text-lg">
              👁️
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Our Vision</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              We envision a highly active, digitized, self-sustaining community of local whole blood, plasma, and platelet donors ready to answer clinical emergency requests at a moment's notice, eliminating waitlists.
            </p>
          </div>
        </div>

        {/* Core Values Section */}
        <div className="space-y-6 pt-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center tracking-tight font-display">Our Core Operational Values</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Value 1 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 text-red-600 dark:text-red-400 flex items-center justify-center rounded-full mx-auto">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Privacy & Integrity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                We handle member registration and contact phone directories with robust client confidentiality and high access security.
              </p>
            </div>

            {/* Value 2 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center rounded-full mx-auto">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Community Driven</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Powered 100% by generous, voluntary blood donors who choose to stand ready to save lives without commercial motives.
              </p>
            </div>

            {/* Value 3 */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 text-green-600 dark:text-green-400 flex items-center justify-center rounded-full mx-auto">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Direct Response</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No third-party brokers, middlemen, or premium charges. Requesters directly speak, match, and align with verified local donors.
              </p>
            </div>
          </div>
        </div>

        {/* Why whole blood matters */}
        <div className="bg-red-50/40 dark:bg-red-950/10 rounded-2xl p-8 sm:p-10 border border-red-100/60 dark:border-red-900/20 space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">Why Whole Blood Donation is Critical</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Whole blood is the most common and versatile type of blood donation. It contains red cells, white cells, platelets, and plasma, which are vital for critical clinical procedures. In major trauma surgeries, childbirth complications, active cancer therapies, and chronic anemia cases, having rapid access to O-negative and other whole blood types is the ultimate dividing line between survival and casualty.
          </p>
        </div>

      </div>
    </div>
  );
};
