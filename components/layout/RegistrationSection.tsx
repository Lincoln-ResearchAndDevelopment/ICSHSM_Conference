"use client";

import React, { useState } from "react";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import { Mail, Smartphone, MapPin, ExternalLink, Copy, Check, CreditCard, Globe } from "lucide-react";
import { useSettings } from "@/lib/context/SettingsContext";

interface FeeItem {
  type: string;
  early: string;
  normal: string;
}

interface FeesContent {
  description?: string;
  rates?: FeeItem[];
}

export default function RegistrationSection({ feesData }: { feesData?: FeesContent }) {
  const { settings } = useSettings();
  const bankDetails = settings?.bank_details || {
    bankName: "Zenith Bank",
    accountName: "Lincoln R&D Business LTD",
    accountNumber: "1311031521",
  };

  const dl = settings?.registration_prices?.delegateLocal || "100,000";
  const di = settings?.registration_prices?.delegateInt || "100";
  const sl = settings?.registration_prices?.scholarLocal || "100,000";
  const si = settings?.registration_prices?.scholarInt || "100";
  const stl = settings?.registration_prices?.studentLocal || "45,000";
  const sti = settings?.registration_prices?.studentInt || "100";

  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [copied, setCopied] = useState(false);

  const ngnRates = [
    { type: "Delegates (Nigeria)", early: `₦${dl}`, normal: `₦${dl}` },
    { type: "Research Scholars", early: `₦${sl}`, normal: `₦${sl}` },
    { type: "Students (Nigeria)", early: `₦${stl}`, normal: `₦${stl}` },
  ];

  const usdRates = [
    { type: "Delegates (International)", early: `USD ${di}`, normal: `USD ${di}` },
    { type: "Research Scholars", early: `USD ${si}`, normal: `USD ${si}` },
    { type: "Students (International)", early: `USD ${sti}`, normal: `USD ${sti}` },
  ];

  const rates = currency === "NGN" ? ngnRates : usdRates;

  const handleCopy = () => {
    navigator.clipboard.writeText(bankDetails.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="registration-wrapper">
      {/* ── Registration Fees ── */}
      <section className="fees-section">
        <div className="section-label">PARTICIPATION</div>
        <h2 className="section-title">Registration Fees</h2>

        {/* Currency Toggle */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="flex bg-gray-100 p-1.5 rounded-2xl">
            <button
              onClick={() => setCurrency("NGN")}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                currency === "NGN"
                  ? "bg-[#9b1d20] text-white shadow-lg"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="flex items-center gap-2">
                🇳🇬 Naira
              </span>
            </button>
            <button
              onClick={() => setCurrency("USD")}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                currency === "USD"
                  ? "bg-[#9b1d20] text-white shadow-lg"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="flex items-center gap-2">
                <Globe size={14} /> USD
              </span>
            </button>
          </div>
        </div>

        {/* Fee Cards */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-left mb-10">
          {rates.map((rate, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all group"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-black text-gray-900 uppercase tracking-tighter leading-tight">
                  {rate.type}
                </h3>
                <div className="w-10 h-10 bg-red-50 rounded-2xl flex items-center justify-center text-[#9b1d20] font-black text-xs flex-shrink-0 ml-2">
                  {idx + 1}
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl group-hover:bg-red-50/50 transition-colors">
                  <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    Early Bird Rate
                  </span>
                  <span className="text-xl font-black text-[#9b1d20]">{rate.early}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl">
                  <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    Normal Rate
                  </span>
                  <span className="text-xl font-black text-gray-900">{rate.normal}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Info — changes based on currency */}
        {currency === "NGN" ? (
          /* ── NGN: Zenith Bank Card ── */
          <div className="mt-4 max-w-xl mx-auto bg-[#9b1d20] text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all duration-700" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-4">
              🇳🇬 Naira Payment — Bank Transfer
            </p>
            <h3 className="text-2xl font-black mb-6 tracking-tight">{bankDetails.bankName}</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center opacity-80 pb-2 border-b border-white/10">
                <span className="text-[10px] font-bold uppercase opacity-60">Account Name</span>
                <span className="font-black text-sm uppercase">{bankDetails.accountName}</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full flex justify-between items-center bg-white/10 p-4 rounded-2xl backdrop-blur-sm hover:bg-white/20 transition-all active:scale-[0.98] group/btn"
              >
                <div className="text-left">
                  <span className="text-[10px] font-bold uppercase opacity-60 block">Account Number</span>
                  <span className="text-2xl font-black tracking-tighter">{bankDetails.accountNumber}</span>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all group-hover/btn:bg-white group-hover/btn:text-[#9b1d20] flex items-center gap-1.5">
                  {copied ? (
                    <>
                      <Check size={14} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy
                    </>
                  )}
                </div>
              </button>
            </div>
            <p className="text-[9px] opacity-50 mt-4 text-center font-medium">
              After payment, upload your receipt on the registration form
            </p>
          </div>
        ) : (
          /* ── USD: Paystack ── */
          <div className="mt-4 max-w-xl mx-auto bg-white border-2 border-[#9b1d20]/10 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#9b1d20]/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-[#9b1d20]/10 transition-all duration-700" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9b1d20] mb-4">
              🌍 USD Payment — Online
            </p>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#9b1d20] rounded-2xl flex items-center justify-center flex-shrink-0">
                <CreditCard size={22} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Paystack</h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Secure Online Payment
                </p>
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
              className="w-full flex items-center justify-center gap-2 px-8 py-5 bg-[#9b1d20] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-red-900/20 hover:shadow-2xl hover:-translate-y-0.5 active:scale-[0.98] transition-all group/btn"
            >
              <CreditCard size={18} />
              Pay Now with Paystack
              <ExternalLink size={14} className="opacity-60 group-hover/btn:translate-x-0.5 transition-transform" />
            </a>

            <p className="text-[9px] text-gray-400 mt-4 text-center font-medium">
              You will be redirected to Paystack&apos;s secure checkout. After payment, upload your receipt on the registration form.
            </p>
          </div>
        )}
      </section>

      {/* ── Venue & Contact ── */}
      <section className="contact-section">
        <div className="contact-inner">
          <div className="contact-text">
            <div className="section-label crimson">VENUE &amp; CONTACT</div>
            <h2 className="contact-title">Virtual Platform</h2>
            <p className="contact-description">
              Organized by Lincoln University College Nigeria. Join us from anywhere in the world on our interactive global virtual platform.
            </p>

            <div className="contact-items">
              <div className="contact-item">
                <div className="contact-icon-wrap">
                  <Mail size={18} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="contact-item-label">EMAIL INQUIRY</p>
                  <a href="mailto:icshsm@lincoln.edu.my" className="contact-item-value">
                    icshsm@lincoln.edu.my
                  </a>
                  <a
                    href="mailto:idrisahmed@lincoln.edu.my"
                    className="hover:text-red-900 transition-colors"
                    style={{ fontSize: "1rem", fontWeight: 900, color: "#111", textDecoration: "none", display: "block" }}
                  >
                    idrisahmed@lincoln.edu.my
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon-wrap">
                  <Smartphone size={18} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="contact-item-label">CONFERENCE SECRETARIAT</p>
                  <p className="contact-item-value" style={{ cursor: "default" }}>
                    Prof. Dr. Idris A. Ahmed
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Map placeholder */}
          <div className="map-wrap flex items-center justify-center bg-gray-50 shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
            <div className="text-center p-12">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin size={32} className="text-[#9b1d20]" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Virtual Platform</h3>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .registration-wrapper {
          background: #fdfdfc;
          color: #1a1a1a;
        }
        .section-label {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          color: #8c1010;
          text-transform: uppercase;
          margin-bottom: 0.6rem;
        }
        .fees-section {
          padding: 100px 5% 120px;
          text-align: center;
          background: #fdfdfc;
        }
        .section-title {
          font-size: clamp(2.5rem, 5vw, 3.5rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: #111;
          margin: 0 0 4rem;
        }
        .contact-section {
          padding: 120px 5%;
          background: #fff;
        }
        .contact-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: center;
        }
        .contact-title {
          font-size: clamp(2.5rem, 5vw, 4rem);
          font-weight: 900;
          letter-spacing: -0.05em;
          color: #111;
          margin: 0 0 1.5rem;
          line-height: 1;
        }
        .contact-description {
          font-size: 1.1rem;
          font-weight: 500;
          color: #666;
          line-height: 1.7;
          margin: 0 0 3.5rem;
          max-width: 450px;
        }
        .contact-items {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .contact-item {
          display: flex;
          align-items: flex-start;
          gap: 20px;
        }
        .contact-icon-wrap {
          width: 50px;
          height: 50px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #9b1d20;
          flex-shrink: 0;
          background: #fdfdfc;
          box-shadow: 0 4px 15px rgba(0,0,0,0.03);
        }
        .contact-item-label {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: #aaa;
          text-transform: uppercase;
          margin: 0 0 6px;
        }
        .contact-item-value {
          font-size: 1rem;
          font-weight: 900;
          color: #111;
          text-decoration: none;
          display: block;
          transition: all 0.3s;
        }
        a.contact-item-value:hover {
          color: #9b1d20;
          transform: translateX(4px);
        }
        .map-wrap {
          border-radius: 40px;
          overflow: hidden;
          box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.15);
          aspect-ratio: 1 / 1;
        }
        @media (max-width: 768px) {
          .contact-inner {
            grid-template-columns: 1fr;
            gap: 60px;
          }
          .map-wrap {
            aspect-ratio: 16 / 9;
            border-radius: 30px;
          }
          .contact-description {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
