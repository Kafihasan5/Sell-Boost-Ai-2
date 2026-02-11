import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input, TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateWinningAngle } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const WinningAngleGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', details: '', audience: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.winningAngles === Infinity || user.usage.winningAngles < limits.winningAngles;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateWinningAngle(formData.product, formData.details, formData.audience);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, winningAngles: user.usage.winningAngles + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'winningAngle', content: text, title: formData.product, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating angles"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🎯 উইনিং মার্কেটিং অ্যাঙ্গেলস">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="পণ্যের নাম" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: লেদার ব্যাগ" />
          <TextArea label="পণ্যের বিস্তারিত" value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} required placeholder="পণ্যের গুণাবলী ও বৈশিষ্ট্য" />
          <Input label="টার্গেট অডিয়েন্স" value={formData.audience} onChange={e => setFormData({...formData, audience: e.target.value})} required placeholder="যেমন: অফিস এক্সিকিউটিভ" />
          
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-green-600 hover:bg-green-700">৫টি মার্কেটিং অ্যাঙ্গেল বের করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="মার্কেটিং অ্যাঙ্গেলস" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Problem-Solution, Storytelling, etc.</div>
        )}
      </div>
    </div>
  );
};