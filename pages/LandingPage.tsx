import React from 'react';
import { Button } from '../components/Button';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-600">🚀 SellBoost AI</div>
          <div className="flex gap-4">
            <Button variant="secondary" onClick={() => onNavigate('login')}>লগইন</Button>
            <Button onClick={() => onNavigate('register')}>রেজিস্টার</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-sm font-medium mb-6">
            ✨ ই-কমার্স সেলারদের জন্য সেরা AI টুল
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
            আপনার অনলাইন সেলিং বাড়ান <span className="text-blue-600">১০ গুণ দ্রুত</span>
          </h1>
          <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
            SellBoost AI দিয়ে তৈরি করুন প্রফেশনাল ফেসবুক অ্যাড ক্যাপশন, অফার আইডিয়া এবং স্মার্ট রিপ্লাই - এক ক্লিকে।
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button className="text-lg px-8 py-4" onClick={() => onNavigate('register')}>
              বিনামূল্যে শুরু করুন
            </Button>
            <Button variant="outline" className="text-lg px-8 py-4">
              কিভাবে কাজ করে?
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-4">✍️</div>
            <h3 className="text-xl font-bold mb-3">স্মার্ট ক্যাপশন জেনারেটর</h3>
            <p className="text-slate-600">
              আপনার প্রোডাক্টের জন্য আকর্ষণীয় হুক, বেনিফিট এবং কল-টু-অ্যাকশন সহ ফেসবুক অ্যাড কপি তৈরি করুন।
            </p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-xl font-bold mb-3">অফার আইডিয়া ক্রিয়েটর</h3>
            <p className="text-slate-600">
              কাস্টমারকে আকৃষ্ট করার জন্য ইউনিক অফার, বান্ডেল এবং ডিসকাউন্ট আইডিয়া জেনারেট করুন।
            </p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-bold mb-3">মেসেঞ্জার রিপ্লাই অ্যাসিস্ট্যান্ট</h3>
            <p className="text-slate-600">
              কাস্টমারের মেসেজের পারফেক্ট রিপ্লাই দিয়ে কনভার্সন রেট বাড়ান। (Pro ফিচার)
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">সহজ ও সাশ্রয়ী প্রাইসিং</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Plan */}
            <div className="border border-slate-200 rounded-2xl p-8 hover:border-blue-400 transition-colors">
              <h3 className="text-xl font-bold text-slate-900">ফ্রি প্ল্যান</h3>
              <div className="text-4xl font-bold mt-4 mb-2">৳০<span className="text-base font-normal text-slate-500">/মাস</span></div>
              <p className="text-slate-500 mb-8">নতুন সেলারদের জন্য</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-slate-700">
                  <span className="text-green-500">✓</span> ১০টি অ্যাড ক্যাপশন / মাস
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <span className="text-green-500">✓</span> ৫টি অফার আইডিয়া / মাস
                </li>
                <li className="flex items-center gap-3 text-slate-400">
                  <span className="text-slate-300">✕</span> মেসেঞ্জার রিপ্লাই টুল
                </li>
              </ul>
              <Button variant="outline" className="w-full" onClick={() => onNavigate('register')}>একাউন্ট খুলুন</Button>
            </div>

            {/* Pro Plan */}
            <div className="border-2 border-blue-600 rounded-2xl p-8 relative shadow-xl">
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">জনপ্রিয়</div>
              <h3 className="text-xl font-bold text-slate-900">প্রো প্ল্যান</h3>
              <div className="text-4xl font-bold mt-4 mb-2">৳৫০০<span className="text-base font-normal text-slate-500">/মাস</span></div>
              <p className="text-slate-500 mb-8">সিরিয়াস সেলারদের জন্য</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-slate-900 font-medium">
                  <span className="text-blue-600">✓</span> আনলিমিটেড অ্যাড ক্যাপশন
                </li>
                <li className="flex items-center gap-3 text-slate-900 font-medium">
                  <span className="text-blue-600">✓</span> আনলিমিটেড অফার আইডিয়া
                </li>
                <li className="flex items-center gap-3 text-slate-900 font-medium">
                  <span className="text-blue-600">✓</span> মেসেঞ্জার রিপ্লাই টুল
                </li>
                <li className="flex items-center gap-3 text-slate-900 font-medium">
                  <span className="text-blue-600">✓</span> প্রায়োরিটি সাপোর্ট
                </li>
              </ul>
              <Button className="w-full" onClick={() => onNavigate('register')}>আপগ্রেড করুন</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-center">
        <p>© 2024 SellBoost AI. All rights reserved.</p>
      </footer>
    </div>
  );
};