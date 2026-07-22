"use client";
import React, { useState, useRef } from "react";
import { motion, useInView, Variants } from "framer-motion";
import { SquigglyLine } from "@/components/ui/SquigglyLine";
import { ErrorState } from "@/components/ui/ErrorState";
import { Info, AlertCircle, TrendingDown, CreditCard, Globe, ExternalLink, Copy, Check } from "lucide-react";
import { useSettings } from "@/lib/context/SettingsContext";

export const RegistrationFeeContent: React.FC = () => {
  const { settings } = useSettings();
  const currentYear = settings?.conference_year || "2026";
  const eventTitle = settings?.event_title || "ICSHSM 2026";
  const bankDetails = settings?.bank_details || {
    bankName: "Zenith Bank",
    accountName: "Lincoln R&D Business LTD",
    accountNumber: "1311031521",
  };

  const [hasError, setHasError] = useState(false);
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-50px" });

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 80, damping: 15 }
    },
  };

  const ngnPrices = {
    delegate: settings?.registration_prices?.delegateLocal || "100,000",
    scholar: settings?.registration_prices?.scholarLocal || "100,000",
    student: settings?.registration_prices?.studentLocal || "45,000",
  };
  const usdPrices = {
    delegate: settings?.registration_prices?.delegateInt || "100",
    scholar: settings?.registration_prices?.scholarInt || "100",
    student: settings?.registration_prices?.studentInt || "100",
  };

  if (hasError) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <ErrorState
          title="Price Loading Error"
          message="We couldn't load the registration fee details. Please refresh or contact support."
          onRetry={() => setHasError(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 mx-auto">
      {/* Header */}
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight mb-4">
          Registration{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9b1d20] to-red-600">Fee</span>
        </h1>
        <div className="flex justify-center lg:justify-start">
          <SquigglyLine />
        </div>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl leading-relaxed">
          Join leading experts at {eventTitle}. Browse our registration tiers designed for delegates, scholars, and students.
        </p>
      </div>

      {/* Currency Toggle */}
      <div className="flex items-center justify-center gap-2 mb-10">
        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setCurrency("NGN")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              currency === "NGN" ? "bg-[#9b1d20] text-white shadow-lg" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            🇳🇬 Naira
          </button>
          <button
            onClick={() => setCurrency("USD")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              currency === "USD" ? "bg-[#9b1d20] text-white shadow-lg" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Globe size={14} className="inline mr-1" /> USD
          </button>
        </div>
      </div>

      {/* Pricing Grid */}
      <motion.div
        ref={containerRef}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
      >
        <motion.div variants={itemVariants}>
          <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#9b1d20] to-red-600" />
            <div className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-[#9b1d20] group-hover:scale-110 transition-transform">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight">Delegates</h3>
                  <p className="text-sm text-gray-500 font-medium">Presenters and Participants</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    {currency === "NGN" ? "Local Participant" : "International"}
                  </div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.delegate : usdPrices.delegate}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Normal Rate</div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.delegate : usdPrices.delegate}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#9b1d20] to-red-600" />
            <div className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-[#9b1d20] group-hover:scale-110 transition-transform">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 4 3 6 3s6-1 6-3v-5"/></svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight">Research Scholar</h3>
                  <p className="text-sm text-gray-500 font-medium">Including PhD Scholars</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    {currency === "NGN" ? "Local Participant" : "International"}
                  </div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.scholar : usdPrices.scholar}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Normal Rate</div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.scholar : usdPrices.scholar}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#9b1d20] to-red-600" />
            <div className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-[#9b1d20] group-hover:scale-110 transition-transform">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight">Student</h3>
                  <p className="text-sm text-gray-500 font-medium">Masters and Bachelor Level</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    {currency === "NGN" ? "Local Participant" : "International"}
                  </div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.student : usdPrices.student}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 group-hover:bg-red-50/30 transition-colors">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Normal Rate</div>
                  <div className="text-3xl font-extrabold text-gray-900">
                    <span className="text-sm font-medium text-gray-500 mr-1">{currency === "NGN" ? "₦" : "USD"}</span>
                    {currency === "NGN" ? ngnPrices.student : usdPrices.student}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Payment Card — changes with currency */}
      {currency === "NGN" ? (
        <div className="mt-6 max-w-xl mx-auto bg-[#9b1d20] text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all duration-700" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-4">🇳🇬 Naira Payment — Bank Transfer</p>
          <h3 className="text-2xl font-black mb-6 tracking-tight">{bankDetails.bankName}</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center opacity-80 pb-2 border-b border-white/10">
              <span className="text-[10px] font-bold uppercase opacity-60">Account Name</span>
              <span className="font-black text-sm uppercase">{bankDetails.accountName}</span>
            </div>
            <button
              type="button"
              onClick={() => { navigator.clipboard.writeText(bankDetails.accountNumber); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="w-full flex justify-between items-center bg-white/10 p-4 rounded-2xl backdrop-blur-sm hover:bg-white/20 transition-all active:scale-[0.98]"
            >
              <div className="text-left">
                <span className="text-[10px] font-bold uppercase opacity-60 block">Account Number</span>
                <span className="text-2xl font-black tracking-tighter">{bankDetails.accountNumber}</span>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5">
                {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
              </div>
            </button>
          </div>
          <p className="text-[9px] opacity-50 mt-4 text-center font-medium">After payment, upload your receipt on the registration form</p>
        </div>
      ) : (
        <div className="mt-6 max-w-xl mx-auto bg-white border-2 border-[#9b1d20]/10 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#9b1d20]/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-[#9b1d20]/10 transition-all duration-700" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9b1d20] mb-4">🌍 USD Payment — Online</p>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-[#9b1d20] rounded-2xl flex items-center justify-center flex-shrink-0">
              <CreditCard size={22} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 tracking-tight">Paystack</h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Secure Online Payment</p>
            </div>
          </div>
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              <span>Accepts Visa, Mastercard, Amex</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              <span>Payment processed in USD</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              <span>Instant confirmation receipt</span>
            </div>
          </div>
          <a
            href="https://paystack.shop/pay/luconf"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-8 py-5 bg-[#9b1d20] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-red-900/20 hover:shadow-2xl hover:-translate-y-0.5 active:scale-[0.98] transition-all"
          >
            <CreditCard size={18} />
            Pay Now with Paystack
            <ExternalLink size={14} className="opacity-60" />
          </a>
          <p className="text-[9px] text-gray-400 mt-4 text-center font-medium">After payment, upload your receipt on the registration form.</p>
        </div>
      )}

      {/* Policy Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-16">
        <div className="bg-red-50/50 rounded-2xl border border-red-100 p-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-[#9b1d20] flex-shrink-0">
              <CreditCard size={24} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">International Transaction Fee</h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="text-[#9b1d20] font-bold text-lg leading-none">*</span>
                International participants are kindly requested to add{" "}
                <span className="font-bold text-gray-900">US$10</span>{" "}
                as a mandatory transaction fee for all cross-border wire transfers and payments.
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gray-50 rounded-2xl border border-gray-100 p-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-[#9b1d20] flex-shrink-0">
              <TrendingDown size={24} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Economic Waiver Programs</h4>
              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                We are committed to inclusive participation. A{" "}
                <span className="font-bold text-gray-900 text-base">25% waiver</span>{" "}
                on registration fees is available for participants from{" "}
                <span className="italic">Lower-Middle Income Economies</span>.
              </p>
              <div className="flex items-center gap-2 text-[#9b1d20] font-bold text-xs uppercase tracking-widest cursor-pointer hover:underline">
                <Info size={16} /> View Eligible Economies List
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 flex items-center gap-3 justify-center p-4 bg-red-50/30 rounded-full border border-red-100/50">
        <AlertCircle size={18} className="text-[#9b1d20]" />
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-tighter">
          Registration deadlines: 30th August (Abstract) & 31st September (Full Paper)
        </p>
      </div>
    </div>
  );
};
