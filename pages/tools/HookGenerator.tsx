import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateHooks } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const HookGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', category: '', audience: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.hooks === Infinity || user.usage.hooks < limits.hooks;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateHooks(formData.product, formData.category, formData.audience);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, hooks: user.usage.hooks + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'hook', content: text, title: formData.product, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating hooks"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🎣 ভাইরাল হুক জেনারেটর">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="পণ্যের নাম" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: ম্যাজিক ক্লিনার" />
          <Input label="ক্যাটাগরি" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required placeholder="যেমন: হোম অ্যাপ্লায়েন্স" />
          <Input label="টার্গেট অডিয়েন্স" value={formData.audience} onChange={e => setFormData({...formData, audience: e.target.value})} required placeholder="যেমন: গৃহিণী" />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full">১০টি হুক জেনারেট করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="আপনার হুকসমূহ" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">তথ্য দিয়ে জেনারেট করুন</div>
        )}
      </div>
    </div>
  );
};