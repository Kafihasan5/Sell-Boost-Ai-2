import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateBackgroundChange } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';

interface Props { user: User; onUpdateUser: (u: User) => void; onUpgrade: () => void; }

export const BackgroundChanger: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [bgPrompt, setBgPrompt] = useState('');

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.backgrounds === Infinity || user.usage.backgrounds < limits.backgrounds;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setReferenceImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return onUpgrade();
    if (!referenceImage) return alert("Upload an image first");
    
    setLoading(true);
    try {
      const base64 = await generateBackgroundChange(referenceImage, bgPrompt);
      setResultImage(base64);
      let updatedUser = { ...user, usage: { ...user.usage, backgrounds: user.usage.backgrounds + 1 } };
      updatedUser = addHistoryItem(updatedUser, { id: Date.now().toString(), type: 'background', content: base64, title: 'BG Change', createdAt: new Date().toISOString() });
      onUpdateUser(updatedUser);
    } catch (e) { alert("Error changing background"); } finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card title="🌄 ব্যাকগ্রাউন্ড চেঞ্জার">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 p-4 rounded-xl text-center bg-slate-50">
             <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="bg-upload" />
             <label htmlFor="bg-upload" className="cursor-pointer block">
               {referenceImage ? <img src={referenceImage} className="max-h-48 mx-auto rounded" /> : <div className="py-8 text-slate-500">📸 ছবি আপলোড করুন</div>}
             </label>
          </div>
          <Input label="নতুন ব্যাকগ্রাউন্ড কেমন হবে?" value={bgPrompt} onChange={e => setBgPrompt(e.target.value)} required placeholder="যেমন: On a wooden table with sunlight, or In a modern kitchen" />
          {canGenerate ? (
            <Button type="submit" isLoading={loading} className="w-full bg-green-600 hover:bg-green-700 text-white">ব্যাকগ্রাউন্ড পরিবর্তন করুন</Button>
          ) : (
            <Button type="button" onClick={onUpgrade} variant="danger" className="w-full">লিমিট শেষ - আপগ্রেড করুন</Button>
          )}
        </form>
      </Card>
      <div className="space-y-6">
        {resultImage ? (
          <Card title="নতুন ছবি">
            <img src={resultImage} className="w-full rounded-lg border border-slate-200" />
            <a href={resultImage} download={`bg-change-${Date.now()}.png`} className="block w-full text-center bg-blue-600 text-white py-2 rounded mt-4">ডাউনলোড</a>
          </Card>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-xl p-10">AI ম্যাজিক দেখুন</div>
        )}
      </div>
    </div>
  );
};