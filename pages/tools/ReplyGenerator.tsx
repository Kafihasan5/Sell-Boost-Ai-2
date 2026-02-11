import React, { useState } from 'react';
import { User, Plan } from '../../types';
import { Button } from '../../components/Button';
import { TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateReply } from '../../services/geminiService';
import { saveUser } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props {
  user: User;
  onUpdateUser: (u: User) => void;
  onUpgrade: () => void;
}

export const ReplyGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [message, setMessage] = useState('');

  // Pro Only Feature
  const isPro = user.plan === Plan.PRO;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const text = await generateReply(message);
      setResult(text);
      
      const updatedUser = {
        ...user,
        usage: { ...user.usage, replies: user.usage.replies + 1 }
      };
      saveUser(updatedUser);
      onUpdateUser(updatedUser);
    } catch (error) {
      alert("Error generating reply.");
    } finally {
      setLoading(false);
    }
  };

  if (!isPro) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl p-10 text-white shadow-xl">
          <div className="text-6xl mb-6">🔒</div>
          <h2 className="text-3xl font-bold mb-4">শুধুমাত্র প্রো ইউজারদের জন্য</h2>
          <p className="text-blue-100 text-lg mb-8">
            স্মার্ট মেসেঞ্জার রিপ্লাই টুল ব্যবহার করতে এবং সেলস বাড়াতে আজই প্রো প্ল্যানে আপগ্রেড করুন।
          </p>
          <Button onClick={onUpgrade} className="bg-white text-blue-600 hover:bg-slate-100 border-none text-lg px-8">
            আনলক করুন - ৳৫০০/মাস
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card title="স্মার্ট রিপ্লাই অ্যাসিস্ট্যান্ট">
        <form onSubmit={handleSubmit}>
          <TextArea 
            label="কাস্টমারের মেসেজ" 
            placeholder="যেমন: ভাইয়া এটার দাম কত? ডেলিভারি চার্জ আছে?"
            value={message}
            onChange={e => setMessage(e.target.value)}
            required
            rows={6}
          />
          <Button type="submit" className="w-full" isLoading={loading}>
            💬 রিপ্লাই লিখুন
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        {result ? (
          <ResultViewer result={result} title="সাজেস্টেড রিপ্লাই" />
        ) : (
          <div className="h-full flex items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
            কাস্টমারের মেসেজ দিয়ে রিপ্লাই জেনারেট করুন
          </div>
        )}
      </div>
    </div>
  );
};