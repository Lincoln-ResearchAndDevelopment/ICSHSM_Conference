"use client";

import React, { useState } from "react";
import { 
  Globe, 
  Shield, 
  Mail, 
  CreditCard, 
  Lock, 
  Database, 
  ChevronRight, 
  Save, 
  Terminal, 
  Activity,
  Layout,
  Calendar,
  MapPin,
  Building2,
  Workflow,
  Sparkles,
  History,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Key
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { updatePassword } from "@/lib/actions/admin";
import { useSettings } from "@/lib/context/SettingsContext";
import { updateConferenceSetting } from "@/lib/actions/admin";
import { useEffect } from "react";

type Tab = "general" | "security" | "roles" | "smtp" | "payment" | "pricing" | "data";

export function AdminSettings() {
  const [activeTab, setActiveTab] = useState<Tab>("general");
  // Global Settings state
  const [globalYear, setGlobalYear] = useState("2026");
  const [eventTitle, setEventTitle] = useState("ICSHSM 2026 at Lincoln University College");
  const [eventDate, setEventDate] = useState("15th - 16th April 2026");
  const [venue, setVenue] = useState("Lincoln University College, Nigeria");
  const [organizer, setOrganizer] = useState("Lincoln University College");
  
  // Payment state
  const [bankName, setBankName] = useState("Access Bank");
  const [accountName, setAccountName] = useState("Lincoln University College Nigeria");
  const [accountNumber, setAccountNumber] = useState("1234567890");
  const [swiftCode, setSwiftCode] = useState("ACCENGLA");

  // Password change state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Pricing state — local defaults ₦45,000 for all categories
  const [delegateLocal, setDelegateLocal] = useState("45,000");
  const [delegateInt, setDelegateInt] = useState("100");
  const [scholarLocal, setScholarLocal] = useState("45,000");
  const [scholarInt, setScholarInt] = useState("100");
  const [studentLocal, setStudentLocal] = useState("45,000");
  const [studentInt, setStudentInt] = useState("100");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { settings, refreshSettings } = useSettings();

  useEffect(() => {
    if (settings) {
      if (settings.conference_year) setGlobalYear(settings.conference_year);
      if (settings.event_title) setEventTitle(settings.event_title);
      if (settings.event_date) setEventDate(settings.event_date);
      if (settings.venue) setVenue(settings.venue);
      if (settings.organizer) setOrganizer(settings.organizer);
      
      if (settings.bank_details) {
        setBankName(settings.bank_details.bankName || "");
        setAccountName(settings.bank_details.accountName || "");
        setAccountNumber(settings.bank_details.accountNumber || "");
        setSwiftCode(settings.bank_details.swiftCode || "");
      }

      if (settings.registration_prices) {
        setDelegateLocal(settings.registration_prices.delegateLocal || "45,000");
        setDelegateInt(settings.registration_prices.delegateInt || "100");
        setScholarLocal(settings.registration_prices.scholarLocal || "45,000");
        setScholarInt(settings.registration_prices.scholarInt || "100");
        setStudentLocal(settings.registration_prices.studentLocal || "45,000");
        setStudentInt(settings.registration_prices.studentInt || "100");
      }
    }
  }, [settings]);

  const handleSaveGeneral = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await updateConferenceSetting("conference_year", globalYear);
      await updateConferenceSetting("event_title", eventTitle);
      await updateConferenceSetting("event_date", eventDate);
      await updateConferenceSetting("venue", venue);
      await updateConferenceSetting("organizer", organizer);
      
      await refreshSettings();
      setMessage("General configuration updated successfully!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePayment = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const bankDetails = { bankName, accountName, accountNumber, swiftCode };
      await updateConferenceSetting("bank_details", bankDetails);
      
      await refreshSettings();
      setMessage("Payment details updated successfully!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePricing = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const pricing = {
        delegateLocal, delegateInt,
        scholarLocal, scholarInt,
        studentLocal, studentInt
      };
      await updateConferenceSetting("registration_prices", pricing);
      
      await refreshSettings();
      setMessage("Pricing configuration updated successfully!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    const result = await updatePassword(newPassword);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setMessage("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
      {/* Sidebar Navigation */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-4 overflow-hidden">
          <h3 className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-400 border-b border-gray-50 mb-4 flex items-center gap-2">
            <Terminal className="w-3 h-3" /> Configuration Domains
          </h3>
          <div className="space-y-1">
            {[
              { id: "general", label: "General Config", icon: Globe },
              { id: "security", label: "Security & Account", icon: Lock },
               { id: "roles", label: "Administrative Roles", icon: Shield },
               { id: "smtp", label: "SMTP & Notifications", icon: Mail },
               { id: "pricing", label: "Registration Pricing", icon: Sparkles },
               { id: "payment", label: "Payment Gateway", icon: CreditCard },
               { id: "data", label: "Data Management", icon: Database }
            ].map((item) => (
              <button 
                key={item.id} 
                onClick={() => setActiveTab(item.id as Tab)}
                className={cn(
                  "w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all duration-300 group",
                  activeTab === item.id ? "bg-red-50 text-[#9b1d20]" : "hover:bg-gray-50 text-gray-500 hover:text-gray-900"
                )}
              >
                <div className="flex items-center gap-4">
                   <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", activeTab === item.id ? "text-[#9b1d20]" : "text-gray-300")} />
                   <span className="text-sm font-bold tracking-tight">{item.label}</span>
                </div>
                {activeTab === item.id && <ChevronRight className="w-4 h-4 opacity-50" />}
              </button>
            ))}
          </div>
          
          <div className="mt-8 p-6 bg-gray-50 rounded-3xl mx-2 border border-gray-100 mb-2">
             <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-[#9b1d20]" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">System Activity Status</span>
             </div>
             <div className="space-y-4">
               <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-50 shadow-sm">
                  <span className="text-xs font-bold text-gray-400">Main Server</span>
                  <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
               </div>
               <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-50 shadow-sm">
                  <span className="text-xs font-bold text-gray-400">Storage API</span>
                  <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-8 space-y-8">
        {activeTab === "general" && (
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between border-b border-gray-50 pb-8">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl shadow-inner border border-blue-100/50">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 leading-tight">General Global Configuration</h2>
                    <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest scale-x-90 origin-left">Basic settings for the ICSHSM 2026 platform</p>
                  </div>
                </div>
                <span className="px-5 py-2 bg-red-50 text-[#9b1d20] rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 shadow-sm">Updated Today</span>
             </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <Layout className="w-3 h-3" /> Event Full Title
                      </label>
                      <input 
                        type="text" 
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:outline-none focus:ring-4 focus:ring-red-100/30 transition-all" 
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <Calendar className="w-3 h-3" /> Event Main Date
                      </label>
                      <input 
                        type="text" 
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                   <div className="space-y-3 pt-2">
                      <label className="text-[10px] font-black text-[#9b1d20] uppercase tracking-widest px-1 flex items-center gap-2">
                         <Sparkles className="w-3 h-3" /> Global Conference Year
                      </label>
                      <input 
                        type="text" 
                        value={globalYear}
                        onChange={(e) => setGlobalYear(e.target.value)}
                        className="w-full px-6 py-4 bg-red-50/50 border border-red-100 rounded-2xl font-black text-lg focus:ring-red-200" 
                        placeholder="e.g. 2027"
                      />
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <MapPin className="w-3 h-3" /> Official Venue
                      </label>
                      <input 
                        type="text" 
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <Building2 className="w-3 h-3" /> Organizing Institute
                      </label>
                      <input 
                        type="text" 
                        value={organizer}
                        onChange={(e) => setOrganizer(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                </div>
              </div>

              <div className="pt-10 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black tracking-widest uppercase text-gray-900 leading-none">Global Sync Engine</p>
                    <p className="text-[10px] font-bold text-gray-400 mt-2">Changes apply globally to frontend tokens</p>
                  </div>
                </div>
                
                {message && activeTab === "general" && (
                  <div className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                    {message}
                  </div>
                )}

                <button 
                  onClick={handleSaveGeneral}
                  disabled={loading}
                  className="px-10 py-4 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 hover:scale-[1.02] transition-all flex items-center gap-2 disabled:opacity-50"
                >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   Save General Config
                </button>
              </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between border-b border-gray-50 pb-8">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-red-50 text-[#9b1d20] rounded-2xl shadow-inner border border-red-100/50">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 leading-tight">Security & Account Access</h2>
                    <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest scale-x-90 origin-left">Manage your administrative credentials</p>
                  </div>
                </div>
             </div>

             <form onSubmit={handlePasswordChange} className="max-w-md space-y-8">
                <div className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <Key className="w-3 h-3" /> New Secret Password
                      </label>
                      <input 
                        type="password" 
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:outline-none focus:ring-4 focus:ring-red-100/30 transition-all" 
                        placeholder="••••••••"
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                         <Key className="w-3 h-3" /> Confirm New Password
                      </label>
                      <input 
                        type="password" 
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:outline-none focus:ring-4 focus:ring-red-100/30 transition-all" 
                        placeholder="••••••••"
                      />
                   </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> {error}
                  </div>
                )}
                {message && (
                  <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {message}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full px-10 py-5 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
                >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                   {loading ? "Updating..." : "Update Security Password"}
                </button>
             </form>
          </div>
        )}

        {activeTab === "payment" && (
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between border-b border-gray-50 pb-8">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl shadow-inner border border-amber-100/50">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 leading-tight">Payment & Bank Configuration</h2>
                    <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest scale-x-90 origin-left">Manage international and local payment details</p>
                  </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Bank Name</label>
                      <input 
                        type="text" 
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Account Name</label>
                      <input 
                        type="text" 
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Account Number</label>
                      <input 
                        type="text" 
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">SWIFT / Routing Code</label>
                      <input 
                        type="text" 
                        value={swiftCode}
                        onChange={(e) => setSwiftCode(e.target.value)}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold" 
                      />
                   </div>
                </div>
             </div>

             <div className="pt-10 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
                {message && activeTab === "payment" && (
                  <div className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                    {message}
                  </div>
                )}
                <button 
                  onClick={handleSavePayment}
                  disabled={loading}
                  className="px-10 py-4 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 transition-all flex items-center gap-2 ml-auto"
                >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   Save Payment Details
                </button>
             </div>
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between border-b border-gray-50 pb-8">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl shadow-inner border border-purple-100/50">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 leading-tight">Registration Pricing</h2>
                    <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest scale-x-90 origin-left">Set local (NGN) and international (USD) fees</p>
                  </div>
                </div>
             </div>

             <div className="space-y-10">
                {/* Delegates Section */}
                <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                   <h3 className="text-sm font-black uppercase tracking-widest text-[#9b1d20] mb-6">Delegates (Presenters & Participants)</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Local Fee (NGN)</label>
                         <input 
                           type="text" 
                           value={delegateLocal}
                           onChange={(e) => setDelegateLocal(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">International Fee (USD)</label>
                         <input 
                           type="text" 
                           value={delegateInt}
                           onChange={(e) => setDelegateInt(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                   </div>
                </div>

                {/* Research Scholar Section */}
                <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                   <h3 className="text-sm font-black uppercase tracking-widest text-[#9b1d20] mb-6">Research Scholars (PhD Scholars)</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Local Fee (NGN)</label>
                         <input 
                           type="text" 
                           value={scholarLocal}
                           onChange={(e) => setScholarLocal(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">International Fee (USD)</label>
                         <input 
                           type="text" 
                           value={scholarInt}
                           onChange={(e) => setScholarInt(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                   </div>
                </div>

                {/* Student Section */}
                <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                   <h3 className="text-sm font-black uppercase tracking-widest text-[#9b1d20] mb-6">Students (Masters & Bachelor)</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Local Fee (NGN)</label>
                         <input 
                           type="text" 
                           value={studentLocal}
                           onChange={(e) => setStudentLocal(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">International Fee (USD)</label>
                         <input 
                           type="text" 
                           value={studentInt}
                           onChange={(e) => setStudentInt(e.target.value)}
                           className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold" 
                         />
                      </div>
                   </div>
                </div>
             </div>

             <div className="pt-10 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
                {message && activeTab === "pricing" && (
                  <div className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                    {message}
                  </div>
                )}
                <button 
                  onClick={handleSavePricing}
                  disabled={loading}
                  className="px-10 py-4 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 transition-all flex items-center gap-2 ml-auto"
                >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   Save Pricing Config
                </button>
             </div>
          </div>
        )}
        {activeTab !== "general" && activeTab !== "security" && activeTab !== "payment" && (
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 text-center py-20 animate-in fade-in slide-in-from-right-4 duration-500">
             <Sparkles className="w-12 h-12 text-gray-200 mx-auto mb-6" />
             <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Component Under Maintenance</h3>
             <p className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-widest">This configuration domain is coming in the next update</p>
          </div>
        )}

        {/* Danger Zone */}
        <div className="bg-red-50 rounded-[2rem] p-10 border border-red-100/50 flex items-center justify-between group">
           <div className="flex items-center gap-6">
              <div className="p-4 bg-white rounded-[1.5rem] shadow-sm group-hover:scale-110 transition-transform duration-500">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 leading-tight">Danger Management Zone</h3>
                <p className="text-sm font-bold text-red-800/60 mt-2 uppercase tracking-widest">Wipe database, reset keys or archive conference</p>
              </div>
           </div>
           <button className="px-8 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-600/10 hover:bg-red-700 transition-all">
             Enter Zone
           </button>
        </div>
      </div>
    </div>
  );
}
