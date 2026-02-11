import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateBundlePlan } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const BundlePlanner: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', niche: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.bundlePlans === Infinity || user.usage.bundlePlans < limits.bundlePlans;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateBundlePlan(formData.product, formData.niche);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, bundlePlans: user.usage.bundlePlans + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'bundlePlan', content: text, title: formData.product, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating bundles"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🛍️ বান্ডেল ও আপসেল প্ল্যানার">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="আপনার মেইন প্রোডাক্ট" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: শ্যাম্পু" />
          <Input label="ক্যাটাগরি / নিস" value={formData.niche} onChange={e => setFormData({...formData, niche: e.target.value})} required placeholder="যেমন: হেয়ার কেয়ার" />
          
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full">বান্ডেল আইডিয়া জেনারেট করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="প্রফিটেবল বান্ডেলস" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Cross-sell & Upsell Strategies</div>
        )}
      </div>
    </div>
  );
};