import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input, TextArea } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateOffers } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';
import { ResultViewer } from '../../components/ResultViewer';

interface Props {
  user: User;
  onUpdateUser: (u: User) => void;
  onUpgrade: () => void;
}

export const OfferGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  
  const [formData, setFormData] = useState({
    productName: '',
    price: '',
    details: ''
  });

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.offers === Infinity || user.usage.offers < limits.offers;
  
  const offerHistory = (user.history || []).filter(h => h.type === 'offer');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return;

    setLoading(true);
    try {
      const text = await generateOffers(formData.productName, formData.price, formData.details);
      setResult(text);
      
      let updatedUser = {
        ...user,
        usage: { ...user.usage, offers: user.usage.offers + 1 }
      };

      updatedUser = addHistoryItem(updatedUser, {
        id: Date.now().toString(),
        type: 'offer',
        content: text,
        title: formData.productName,
        createdAt: new Date().toISOString()
      });

      onUpdateUser(updatedUser);
    } catch (error) {
      alert("Error generating offers.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (content: string) => {
    setResult(content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!canGenerate) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">লিমিট শেষ!</h2>
        <Button onClick={onUpgrade}>আপগ্রেড করুন</Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <Card title="অফার আইডিয়া জেনারেটর">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="পণ্যের নাম" 
              placeholder="যেমন: প্রিমিয়াম টি-শার্ট"
              value={formData.productName}
              onChange={e => setFormData({...formData, productName: e.target.value})}
              required
            />
            <Input 
              label="পণ্যের দাম" 
              placeholder="৫০০ টাকা"
              value={formData.price}
              onChange={e => setFormData({...formData, price: e.target.value})}
              required
            />
            <TextArea
              label="কি কি থাকছে / বিস্তারিত"
              placeholder="যেমন: ১টি টি-শার্ট, ১টি প্যান্ট, প্রিমিয়াম প্যাকেজিং..."
              value={formData.details}
              onChange={e => setFormData({...formData, details: e.target.value})}
              required
              rows={4}
            />
            <Button type="submit" isLoading={loading} className="w-full">
              💡 আইডিয়া দিন
            </Button>
          </form>
        </Card>

        {offerHistory.length > 0 && (
          <Card title="পূর্ববর্তী অফার আইডিয়া (History)">
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {offerHistory.map((item) => (
                <div key={item.id} className="p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-slate-800 text-sm">{item.title}</h4>
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button variant="secondary" className="!py-1 !px-2 !text-xs w-full" onClick={() => loadFromHistory(item.content)}>
                    👁️ দেখুন
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-6">
        {result ? (
          <ResultViewer result={result} title="জেনারেটেড অফারসমূহ" />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-10 min-h-[300px]">
            <div className="text-4xl mb-4">💡</div>
            <p>আপনার পণ্যের বিবরণ দিয়ে আইডিয়া জেনারেট করুন</p>
          </div>
        )}
      </div>
    </div>
  );
};