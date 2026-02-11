import React, { useState } from 'react';
import { User, Plan, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input, TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateCaption } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props {
  user: User;
  onUpdateUser: (u: User) => void;
  onUpgrade: () => void;
}

export const CaptionGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  
  const [formData, setFormData] = useState({
    product: '',
    audience: '',
    price: '',
    offer: ''
  });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.captions === Infinity || user.usage.captions < limits.captions;
  
  const captionHistory = (user.history || []).filter(h => h.type === 'caption');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return;

    setLoading(true);
    try {
      const text = await generateCaption(
        formData.product,
        formData.audience,
        formData.price,
        formData.offer
      );
      setResult(text);
      
      let updatedUser = {
        ...user,
        usage: { ...user.usage, captions: user.usage.captions + 1 }
      };

      updatedUser = addHistoryItem(updatedUser, {
        id: Date.now().toString(),
        type: 'caption',
        content: text,
        title: formData.product,
        createdAt: new Date().toISOString()
      });

      onUpdateUser(updatedUser);
    } catch (error) {
      alert("Something went wrong. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (content: string) => {
    setResult(content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!canGenerate) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">আপনার লিমিট শেষ! 😢</h2>
        <p className="text-slate-600 mb-8">আরও ক্যাপশন তৈরি করতে প্রো প্ল্যানে আপগ্রেড করুন।</p>
        <Button onClick={onUpgrade} className="bg-gradient-to-r from-blue-600 to-purple-600">
          এখনই আপগ্রেড করুন
        </Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <Card title="ক্যাপশন জেনারেটর">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="পণ্যের নাম" 
              placeholder="যেমন: প্রিমিয়াম লেদার ওয়ালেট"
              value={formData.product}
              onChange={e => setFormData({...formData, product: e.target.value})}
              required
            />
            <Input 
              label="টার্গেট অডিয়েন্স" 
              placeholder="যেমন: কর্পোরেট চাকুরিজীবী"
              value={formData.audience}
              onChange={e => setFormData({...formData, audience: e.target.value})}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="দাম" 
                placeholder="১২০০ টাকা"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                required
              />
              <Input 
                label="অফার (অপশনাল)" 
                placeholder="ফ্রি ডেলিভারি"
                value={formData.offer}
                onChange={e => setFormData({...formData, offer: e.target.value})}
              />
            </div>
            <Button type="submit" className="w-full" isLoading={loading}>
              ✨ ক্যাপশন তৈরি করুন
            </Button>
          </form>
        </Card>

        {captionHistory.length > 0 && (
          <Card title="পূর্ববর্তী ক্যাপশন (History)">
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {captionHistory.map((item) => (
                <div key={item.id} className="p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-slate-800 text-sm">{item.title}</h4>
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button variant="secondary" className="!py-1 !px-2 !text-xs w-full" onClick={() => loadFromHistory(item.content)}>
                    👁️ দেখুন
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="আপনার ক্যাপশন" />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-10 min-h-[300px]">
            <div className="text-4xl mb-4">✨</div>
            <p>আপনার ডিটেইলস দিয়ে জেনারেট বাটনে ক্লিক করুন</p>
          </div>
        )}
      </div>
    </div>
  );
};