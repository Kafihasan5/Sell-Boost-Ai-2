import React, { useState } from 'react';
import { User, PLAN_LIMITS, HistoryItem } from '../../types';
import { Button } from '../../components/Button';
import { Input, TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateAdPack } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';
import { FacebookAdPreview } from '../../components/FacebookAdPreview';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const AdPackGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', details: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.adPacks === Infinity || user.usage.adPacks < limits.adPacks;

  // Get history for ad packs
  const history = (user.history || []).filter(h => h.type === 'adPack');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateAdPack(formData.product, formData.details);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, adPacks: user.usage.adPacks + 1 } };
      updatedUser = addHistoryItem(updatedUser, { 
        id: Date.now().toString(), 
        type: 'adPack', 
        content: text, 
        title: formData.product || 'Ad Pack', 
        createdAt: new Date().toISOString() 
      });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating ad pack"); } finally { setLoading(false); }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setResult(item.content);
    setFormData(prev => ({ ...prev, product: item.title }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper to parse the new structure for the preview
  const parseAdData = (jsonStr: string) => {
    try {
      const arr = JSON.parse(jsonStr);
      if (Array.isArray(arr)) {
        return {
          primaryText: arr.find(i => i.title.includes("Primary"))?.content || "",
          headline: arr.find(i => i.title.includes("Headline"))?.content || "",
          description: arr.find(i => i.title.includes("Description"))?.content || "",
          cta: arr.find(i => i.title.includes("Call"))?.content || "",
        };
      }
    } catch(e) { return null; }
    return null;
  };

  const adData = result ? parseAdData(result) : null;

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <Card title="📦 কমপ্লিট অ্যাড প্যাক জেনারেটর">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="পণ্যের নাম" 
              value={formData.product} 
              onChange={e => setFormData({...formData, product: e.target.value})} 
              required 
              placeholder="যেমন: প্রিমিয়াম লেদার ব্যাগ" 
            />
            <TextArea 
              label="পণ্যের বিস্তারিত বিবরণ (বৈশিষ্ট্য, অফার, দাম)" 
              value={formData.details} 
              onChange={e => setFormData({...formData, details: e.target.value})} 
              required 
              rows={6} 
              placeholder="পণ্যের গুণাবলী, বর্তমান অফার এবং কেন মানুষ এটি কিনবে - সব বিস্তারিত লিখুন।" 
            />
            {canGenerate ? (
              <Button type="submit" isLoading={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600">
                পুরো মার্কেটিং প্যাক তৈরি করুন
              </Button>
            ) : (
              <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
            )}
          </form>
        </Card>

        {/* Saved History Section */}
        {history.length > 0 && (
          <Card title="সেভ করা অ্যাড প্যাক (Saved)">
             <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
               {history.map(item => (
                 <div 
                   key={item.id} 
                   className="p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex justify-between items-center group" 
                   onClick={() => loadFromHistory(item)}
                 >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-slate-800 text-sm truncate">{item.title}</h4>
                      <p className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Button variant="secondary" className="!py-1 !px-3 !text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      View
                    </Button>
                 </div>
               ))}
             </div>
          </Card>
        )}
      </div>
      
      <div className="space-y-6">
        {result && adData ? (
           <>
             <div>
               <h3 className="text-lg font-bold text-slate-800 mb-4">ফেসবুক অ্যাড প্রিভিউ</h3>
               <FacebookAdPreview data={adData} />
             </div>
             
             {/* Divider */}
             <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-400 text-sm">আলাদাভাবে কপি করুন</span>
                <div className="flex-grow border-t border-slate-200"></div>
             </div>

             {/* Full Result Viewer for individual copying */}
             <ResultViewer result={result} title="সব সেকশন" />
           </>
        ) : result ? (
          // Fallback if parsing fails but result exists
          <ResultViewer result={result} title="আপনার অ্যাড প্যাক" />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">
            <div className="text-4xl mb-4">📢</div>
            <p className="text-center">Primary Text, Headline, Hooks এবং CTA সহ সম্পূর্ণ ফেসবুক অ্যাড তৈরি করুন।</p>
          </div>
        )}
      </div>
    </div>
  );
};