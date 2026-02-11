import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateCommentReply } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const CommentReplyGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [comment, setComment] = useState('');

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.comments === Infinity || user.usage.comments < limits.comments;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    setLoading(true);
    try {
      const text = await generateCommentReply(comment);
      setResult(text);
      let updatedUser = { ...user, usage: { ...user.usage, comments: user.usage.comments + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'comment', content: text, title: comment.substring(0, 20), createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error generating reply"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🗨️ কমেন্ট রিপ্লাই জেনারেটর">
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextArea label="কাস্টমারের কমেন্ট" value={comment} onChange={e => setComment(e.target.value)} required rows={4} placeholder="যেমন: দাম কত? বা ডেলিভারি চার্জ ফ্রি?" />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full">স্মার্ট রিপ্লাই লিখুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="সাজেস্টেড রিপ্লাই" />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">কমেন্ট পেস্ট করুন</div>
        )}
      </div>
    </div>
  );
};