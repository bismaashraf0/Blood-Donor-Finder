import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqData: FAQItem[] = [
    {
      question: 'Who is eligible to donate whole blood?',
      answer: 'Healthy individuals who are between 18 and 65 years old, weigh at least 50 kg, have normal pulse and temperature logs, and have no historical high-risk medical conditions or transmissible infectious histories are fully eligible to donate whole blood.'
    },
    {
      question: 'What is the required donation frequency?',
      answer: 'To allow optimal iron level recoveries, healthy male donors can safely donate whole blood every 12 weeks (3 months), and healthy female donors can safely donate whole blood every 16 weeks (4 months). Plasmas and platelets can be donated more frequently.'
    },
    {
      question: 'Is whole blood donation entirely safe?',
      answer: 'Yes! Blood donation is an extremely safe, routine clinical process. Every single needle, bag, and collection tube is 100% sterile, used exactly once for you, and immediately incinerated. There is absolutely zero risk of contracting any viral infection from donating blood.'
    },
    {
      question: 'How long does the donation process take?',
      answer: 'The physical blood drawing itself takes only 8 to 12 minutes to collect a standard 450ml unit. However, the entire clinical check, history form review, and post-donation relaxation/snack window takes approximately 45 to 60 minutes overall.'
    },
    {
      question: 'Who can receive O-negative blood type?',
      answer: 'O-Negative is the absolute universal donor whole blood type. Red blood cells from O-negative donors can safely be transfused to patients of any other blood group (A, B, AB, or O). That is why critical emergency ambulances and emergency suites keep O-negative units in constant high supply.'
    },
    {
      question: 'What should I eat or drink before donating blood?',
      answer: 'Ensure you drink at least 3-4 full glasses of clean water in the 3-4 hours leading up to your clinic slot. Eat a healthy, light, iron-rich, and non-fatty meal. Strictly avoid fatty products like burgers, fries, or ice cream beforehand, as fats can cloud clinical screening tests.'
    }
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-16 transition-colors duration-200 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <HelpCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
            Donor Eligibility & FAQ
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
            Review detailed medical criteria, timing metrics, pre-donation nutritional guidelines, and safety practices.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqData.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                id={`faq-item-${index}`}
                key={index}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-900/60 overflow-hidden shadow-xs transition-all duration-150"
              >
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full text-left px-6 py-5 flex justify-between items-center text-slate-900 dark:text-white hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors focus:outline-none cursor-pointer"
                >
                  <span className="font-bold text-sm sm:text-base font-display">{item.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-red-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-xs sm:text-sm text-slate-650 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/50 pt-4 leading-relaxed bg-slate-50/20 dark:bg-slate-950/20">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Safety Badge Notice */}
        <div className="bg-green-50/50 dark:bg-green-950/10 border border-green-100/60 dark:border-green-900/30 rounded-2xl p-6 flex items-start space-x-3 text-green-800 dark:text-green-300">
          <ShieldCheck className="w-6 h-6 flex-shrink-0 text-green-600 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm font-display">Professional Medical Disclaimer</h3>
            <p className="text-xs text-green-700 dark:text-green-400 leading-relaxed">
              All clinical eligibility checklists and parameters listed above are standard, general community guidelines. Prior to physical draws, certified clinical doctors and phlebotomists will review your detailed history and verify vitals.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
