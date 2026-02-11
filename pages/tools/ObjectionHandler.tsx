import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input, TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateObjectionResponse } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const ObjectionHandler: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [formData, setFormData] = useState({ product: '', objection: '' });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.objections === Infinity || user.usage.objections < limits.objections;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateObjectionResponse(formData.objection, formData.product);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, objections: user.usage.objections + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'objection', content: text, title: formData.objection.substring(0, 20), createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating response"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🛡️ অবজেকশন হ্যান্ডলার">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="পণ্যের নাম" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} required placeholder="যেমন: ফিটনেস ওয়াচ" />
          <TextArea label="কাস্টমারের আপত্তি / প্রশ্ন (Objection)" value={formData.objection} onChange={e => setFormData({...formData, objection: e.target.value})} required rows={3} placeholder="যেমন: দাম অনেক বেশি মনে হচ্ছে..." />
          
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-red-600 hover:bg-red-700">কনভেন্সিং উত্তর তৈরি করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="স্মার্ট রেসপন্স" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Confident & Reassuring Answers</div>
        )}
      </div>
    </div>
  );
};