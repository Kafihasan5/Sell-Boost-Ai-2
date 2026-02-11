import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateBio } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const BioGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ niche: '', usp: '', audience: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.bios === Infinity || user.usage.bios < limits.bios;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateBio(formData.niche, formData.usp, formData.audience);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, bios: user.usage.bios + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'bio', content: text, title: formData.niche, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating bio"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🆔 ফেইসবুক পেইজ বায়ো">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="ব্যাবসার ধরণ (Niche)" value={formData.niche} onChange={e => setFormData({...formData, niche: e.target.value})} required placeholder="যেমন: অর্গানিক ফুড" />
          <Input label="আপনার বিশেষত্ব (USP)" value={formData.usp} onChange={e => setFormData({...formData, usp: e.target.value})} required placeholder="যেমন: কেমিক্যাল মুক্ত, সরাসরি গ্রাম থেকে" />
          <Input label="কারা আপনার কাস্টমার" value={formData.audience} onChange={e => setFormData({...formData, audience: e.target.value})} required placeholder="যেমন: স্বাস্থ্য সচেতন মানুষ" />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full">বায়ো জেনারেট করুন</Button>
          ) : (
             <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="প্রফেশনাল বায়ো" />
        ) : (
           <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">আপনার পেইজের জন্য সেরা বায়ো</div>
        )}
      </div>
    </div>
  );
};