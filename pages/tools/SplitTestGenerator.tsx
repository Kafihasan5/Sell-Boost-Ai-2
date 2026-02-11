import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateSplitTest } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const SplitTestGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', offer: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.splitTests === Infinity || user.usage.splitTests < limits.splitTests;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateSplitTest(formData.product, formData.offer);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, splitTests: user.usage.splitTests + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'splitTest', content: text, title: formData.product, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating tests"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="⚖️ A/B টেস্টিং আইডিয়া">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="পণ্যের নাম" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: ব্লুটুথ হেডফোন" />
          <Input label="বর্তমান অফার (যদি থাকে)" value={formData.offer} onChange={e => setFormData({...formData, offer: e.target.value})} placeholder="যেমন: ১০% ডিসকাউন্ট" />
          
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-indigo-600 hover:bg-indigo-700">টেস্টিং ভেরিয়েশন তৈরি করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="টেস্ট ভেরিয়েশনস" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Headline & CTA Variations</div>
        )}
      </div>
    </div>
  );
};