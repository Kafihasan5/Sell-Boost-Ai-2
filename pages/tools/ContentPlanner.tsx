import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateContentPlan } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const ContentPlanner: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [niche, setNiche] = useState('');

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.plans === Infinity || user.usage.plans < limits.plans;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateContentPlan(niche);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, plans: user.usage.plans + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'plan', content: text, title: niche, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating plan"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="📅 ৭ দিনের কন্টেন্ট প্ল্যানার">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="আপনার ব্যবসার ধরণ (Niche)" value={niche} onChange={e => setNiche(e.target.value)} required placeholder="যেমন: ফ্যাশন, গ্যাজেট, ফুড" />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">প্ল্যান তৈরি করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="আপনার উইকলি প্ল্যান" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">প্রতিদিনের কন্টেন্ট আইডিয়া</div>
        )}
      </div>
    </div>
  );
};