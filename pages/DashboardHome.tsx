import React from 'react';
import { User, Plan, PLAN_LIMITS } from '../types';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

interface DashboardHomeProps {
  user: User;
  onNavigate: (page: string) => void;
  onUpgrade: () => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ user, onNavigate, onUpgrade }) => {
  const limits = PLAN_LIMITS[user.plan];
  const isPro = user.plan === Plan.PRO;

  const UsageBar = ({ label, used, limit }: { label: string, used: number, limit: number }) => {
    const percent = limit === Infinity ? 0 : Math.min(100, (used / limit) * 100);
    const limitText = limit === Infinity ? "∞" : limit;
    
    return (
      <div className="mb-4 last:mb-0">
        <div className="flex justify-between text-xs mb-1">
          <span className="font-medium text-slate-700">{label}</span>
          <span className="text-slate-500">{used} / {limitText}</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${isPro ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-blue-500'}`} 
            style={{ width: limit === Infinity ? '100%' : `${percent}%` }}
          ></div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Usage Card */}
        <Card title="আপনার ব্যবহার (Monthly Usage)">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2">
            <UsageBar label="অ্যাড প্যাক" used={user.usage.adPacks} limit={limits.adPacks} />
            <UsageBar label="উইনিং অ্যাঙ্গেল" used={user.usage.winningAngles} limit={limits.winningAngles} />
            <UsageBar label="প্রাইস সাইকোলজি" used={user.usage.pricePsychology} limit={limits.pricePsychology} />
            <UsageBar label="হুক জেনারেটর" used={user.usage.hooks} limit={limits.hooks} />
            <UsageBar label="অ্যাড ক্যাপশন" used={user.usage.captions} limit={limits.captions} />
            <UsageBar label="অফার আইডিয়া" used={user.usage.offers} limit={limits.offers} />
            <UsageBar label="কন্টেন্ট প্ল্যানার" used={user.usage.plans} limit={limits.plans} />
            <UsageBar label="রিরাইটার" used={user.usage.descriptions} limit={limits.descriptions} />
            <UsageBar label="A/B টেস্ট" used={user.usage.splitTests} limit={limits.splitTests} />
            <UsageBar label="অবজেকশন" used={user.usage.objections} limit={limits.objections} />
          </div>
          
          {!isPro && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <p className="text-sm text-yellow-800 mb-3 text-center">
                লিমিট শেষ? আনলিমিটেড এক্সেস পেতে আপগ্রেড করুন।
              </p>
              <Button onClick={onUpgrade} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white border-none">
                🚀 প্রো প্ল্যানে আপগ্রেড করুন
              </Button>
            </div>
          )}
        </Card>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
           {[
             { id: 'ad-pack', icon: '📦', label: 'অ্যাড প্যাক', color: 'bg-blue-600' },
             { id: 'winning-angle', icon: '🎯', label: 'উইনিং অ্যাঙ্গেল', color: 'bg-green-600' },
             { id: 'hook', icon: '🎣', label: 'ভাইরাল হুক', color: 'bg-pink-600' },
             { id: 'price-psychology', icon: '💰', label: 'প্রাইসিং', color: 'bg-purple-600' },
             { id: 'caption', icon: '✍️', label: 'ক্যাপশন', color: 'bg-indigo-600' },
             { id: 'planner', icon: '📅', label: 'প্ল্যানার', color: 'bg-orange-600' },
           ].map(action => (
             <button 
                key={action.id}
                onClick={() => onNavigate(action.id)}
                className="p-4 bg-white border border-slate-100 shadow-sm rounded-xl hover:shadow-md transition-all text-left flex items-center gap-3 group"
              >
                <div className={`w-10 h-10 rounded-lg ${action.color} text-white flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
                  {action.icon}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">{action.label}</h3>
                  <p className="text-xs text-slate-400">Generate Now</p>
                </div>
              </button>
           ))}
        </div>
      </div>

      <Card title="সাবস্ক্রিপশন ডিটেইলস">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-slate-500">বর্তমান প্ল্যান</p>
            <p className="text-2xl font-bold text-slate-900 capitalize flex items-center gap-2">
              {user.plan}
              {isPro && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">PRO</span>}
            </p>
          </div>
          {!isPro && (
             <Button variant="outline" onClick={onUpgrade}>প্ল্যান পরিবর্তন করুন</Button>
          )}
        </div>
      </Card>
    </div>
  );
};