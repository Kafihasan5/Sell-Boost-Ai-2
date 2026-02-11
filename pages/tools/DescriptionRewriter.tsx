import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { rewriteDescription } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const DescriptionRewriter: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [description, setDescription] = useState('');

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.descriptions === Infinity || user.usage.descriptions < limits.descriptions;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await rewriteDescription(description);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, descriptions: user.usage.descriptions + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'description', content: text, title: description.substring(0,20), createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error rewriting"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="📝 ডেসক্রিপশন রিরাইটার">
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextArea label="বর্তমান ডেসক্রিপশন" value={description} onChange={e => setDescription(e.target.value)} required rows={8} placeholder="আপনার প্রোডাক্টের সাধারণ বর্ণনা এখানে দিন..." />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full">৪টি ভার্সনে কনভার্ট করুন</Button>
          ) : (
             <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="অপটিমাইজড ডেসক্রিপশন" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">Short, SEO, FB Friendly Version</div>
        )}
      </div>
    </div>
  );
};