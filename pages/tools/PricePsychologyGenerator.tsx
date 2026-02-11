import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generatePricePsychology } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const PricePsychologyGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', price: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.pricePsychology === Infinity || user.usage.pricePsychology < limits.pricePsychology;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generatePricePsychology(formData.product, formData.price);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, pricePsychology: user.usage.pricePsychology + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'pricePsychology', content: text, title: formData.product, createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating pricing"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="💰 সাইকোলজিক্যাল প্রাইসিং">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="পণ্যের নাম" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: স্মার্ট ওয়াচ" />
          <Input label="বর্তমান দাম / টার্গেট প্রাইস" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required placeholder="যেমন: ১৫০০ টাকা" />
          
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-purple-600 hover:bg-purple-700">সেরা প্রাইসিং স্ট্র্যাটেজি দেখুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="প্রাইসিং হ্যাকস" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Decoy, Anchor & Urgency Pricing Ideas</div>
        )}
      </div>
    </div>
  );
};